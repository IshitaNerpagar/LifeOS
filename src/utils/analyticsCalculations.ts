import type {
  AnalyticsDateRange,
  AnalyticsInsight,
  AnalyticsSummary,
  DailyTaskTrendPoint,
  HabitConsistencySummary,
  HabitTrendPoint,
  PriorityDistributionPoint,
  TaskStatusSplitPoint,
  UpcomingDeadlineItem,
  WeeklyScorePoint,
} from '../types/analytics'
import type { CalendarEvent } from '../types/event'
import type { Habit } from '../types/habit'
import type { Task } from '../types/task'
import {
  addDaysToDateKey,
  calculateCurrentStreak,
  calculateLongestStreak,
  parseLocalDateKey,
} from './habitCalculations'
import { getTodayDateKey, isTaskOverdue, toLocalDateKey } from './taskUtils'

const RANGE_DAYS_MAP: Record<Exclude<AnalyticsDateRange, 'all'>, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
}

function safePercent(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((numerator / denominator) * 100)))
}

function formatAxisDayLabel(dateKey: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
  }).format(parseLocalDateKey(dateKey))
}

function formatMonthDayLabel(dateKey: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(parseLocalDateKey(dateKey))
}

/**
 * Computes the inclusive start YYYY-MM-DD key for the selected AnalyticsDateRange.
 */
export function getRangeStartKey(
  range: AnalyticsDateRange,
  tasks: Task[],
  habits: Habit[],
  todayKey = getTodayDateKey(),
): string {
  if (range !== 'all') {
    return addDaysToDateKey(todayKey, -(RANGE_DAYS_MAP[range] - 1))
  }

  let earliest = addDaysToDateKey(todayKey, -29)

  for (const task of tasks) {
    if (task.dueDate && task.dueDate < earliest) {
      earliest = task.dueDate
    }
    if (task.createdAt) {
      const createdKey = toLocalDateKey(new Date(task.createdAt))
      if (createdKey < earliest) earliest = createdKey
    }
  }

  for (const habit of habits) {
    for (const dateKey of habit.completedDates) {
      if (dateKey < earliest) earliest = dateKey
    }
    if (habit.createdAt) {
      const createdKey = toLocalDateKey(new Date(habit.createdAt))
      if (createdKey < earliest) earliest = createdKey
    }
  }

  return earliest > todayKey ? todayKey : earliest
}

/**
 * Counts calendar days between startKey and endKey inclusive (minimum 1).
 */
export function countDaysInclusive(startKey: string, endKey: string): number {
  if (endKey < startKey) return 1
  const start = parseLocalDateKey(startKey)
  const end = parseLocalDateKey(endKey)
  const diffMs = end.getTime() - start.getTime()
  return Math.max(1, Math.round(diffMs / 86_400_000) + 1)
}

/**
 * Computes tasks completed/pending per day over the last 7 local calendar days ending today.
 */
export function calculateDailyTaskTrends(
  tasks: Task[],
  todayKey = getTodayDateKey(),
): DailyTaskTrendPoint[] {
  return Array.from({ length: 7 }, (_, index) => {
    const dateKey = addDaysToDateKey(todayKey, index - 6)
    const dueOnDay = tasks.filter((task) => task.dueDate === dateKey)
    const completed = dueOnDay.filter((task) => task.completed).length
    const pending = dueOnDay.length - completed

    return {
      dateKey,
      label: formatAxisDayLabel(dateKey),
      completed,
      pending,
      totalDue: dueOnDay.length,
    }
  })
}

/**
 * Computes weekly productivity score (0–100) for a given 7-day window [weekStartKey..weekEndKey].
 */
export function calculateWindowProductivityScore(
  tasks: Task[],
  habits: Habit[],
  startKey: string,
  endKey: string,
): { score: number; tasksCompleted: number; habitCheckIns: number } {
  const windowTasks = tasks.filter(
    (task) => task.dueDate >= startKey && task.dueDate <= endKey,
  )
  const tasksCompleted = windowTasks.filter((task) => task.completed).length
  const taskRate =
    windowTasks.length > 0 ? safePercent(tasksCompleted, windowTasks.length) : null

  const daysInWindow = countDaysInclusive(startKey, endKey)
  let habitCheckIns = 0
  let expectedHabitCheckIns = 0

  for (const habit of habits) {
    const done = habit.completedDates.filter(
      (d) => d >= startKey && d <= endKey,
    ).length
    habitCheckIns += done
    expectedHabitCheckIns += (habit.targetDaysPerWeek / 7) * daysInWindow
  }

  const habitRate =
    habits.length > 0 && expectedHabitCheckIns > 0
      ? safePercent(habitCheckIns, expectedHabitCheckIns)
      : null

  let score = 0
  if (taskRate !== null && habitRate !== null) {
    score = Math.round(taskRate * 0.5 + habitRate * 0.5)
  } else if (taskRate !== null) {
    score = taskRate
  } else if (habitRate !== null) {
    score = habitRate
  }

  return { score, tasksCompleted, habitCheckIns }
}

/**
 * Computes weekly productivity scores across the last 4 rolling 7-day weeks ending today.
 */
export function calculateLastFourWeeksProductivity(
  tasks: Task[],
  habits: Habit[],
  todayKey = getTodayDateKey(),
): WeeklyScorePoint[] {
  return Array.from({ length: 4 }, (_, index) => {
    const weeksAgo = 3 - index
    const endKey = addDaysToDateKey(todayKey, -weeksAgo * 7)
    const startKey = addDaysToDateKey(endKey, -6)
    const metrics = calculateWindowProductivityScore(
      tasks,
      habits,
      startKey,
      endKey,
    )

    return {
      weekLabel: weeksAgo === 0 ? 'This wk' : `${weeksAgo}w ago`,
      rangeLabel: `${formatMonthDayLabel(startKey)} – ${formatMonthDayLabel(endKey)}`,
      score: metrics.score,
      tasksCompleted: metrics.tasksCompleted,
      habitCheckIns: metrics.habitCheckIns,
    }
  })
}

/**
 * Computes habit completion rate trends across the selected AnalyticsDateRange.
 */
export function calculateHabitTrendSeries(
  habits: Habit[],
  range: AnalyticsDateRange,
  startKey: string,
  todayKey = getTodayDateKey(),
): HabitTrendPoint[] {
  if (habits.length === 0) return []

  const totalDays = countDaysInclusive(startKey, todayKey)

  if (range === '7d' || totalDays <= 14) {
    return Array.from({ length: Math.min(totalDays, 14) }, (_, index) => {
      const dateKey = addDaysToDateKey(todayKey, -(Math.min(totalDays, 14) - 1 - index))
      const checkIns = habits.filter((habit) =>
        habit.completedDates.includes(dateKey),
      ).length
      return {
        label: range === '7d' ? formatAxisDayLabel(dateKey) : formatMonthDayLabel(dateKey),
        completionRate: safePercent(checkIns, habits.length),
        checkIns,
      }
    })
  }

  // Group into clean buckets (~7–10 points) for 30d, 90d, and All Time readability
  const bucketCount = range === '30d' ? 6 : 8
  const bucketSize = Math.max(1, Math.ceil(totalDays / bucketCount))
  const points: HabitTrendPoint[] = []

  for (let i = 0; i < bucketCount; i += 1) {
    const bucketStart = addDaysToDateKey(startKey, i * bucketSize)
    if (bucketStart > todayKey) break
    const rawEnd = addDaysToDateKey(bucketStart, bucketSize - 1)
    const bucketEnd = rawEnd > todayKey ? todayKey : rawEnd
    const spanDays = countDaysInclusive(bucketStart, bucketEnd)

    let checkIns = 0
    for (const habit of habits) {
      checkIns += habit.completedDates.filter(
        (d) => d >= bucketStart && d <= bucketEnd,
      ).length
    }

    const expected = habits.length * spanDays
    points.push({
      label: formatMonthDayLabel(bucketStart),
      completionRate: safePercent(checkIns, expected),
      checkIns,
    })
  }

  return points
}

/**
 * Generates rule-based productivity insights strictly from observed application data.
 */
export function buildProductivityInsights(params: {
  tasksInRange: Task[]
  overdueCount: number
  dailyTaskTrends: DailyTaskTrendPoint[]
  habits: Habit[]
  consistentHabits: HabitConsistencySummary[]
  taskCompletionRate: number
  todayKey: string
}): AnalyticsInsight[] {
  const {
    tasksInRange,
    overdueCount,
    dailyTaskTrends,
    habits,
    consistentHabits,
    taskCompletionRate,
    todayKey,
  } = params

  const insights: AnalyticsInsight[] = []

  // 1. Most productive day over the last 7 days (tasks completed + habit check-ins)
  let bestDay: { label: string; score: number } | null = null
  for (const point of dailyTaskTrends) {
    const habitChecks = habits.filter((habit) =>
      habit.completedDates.includes(point.dateKey),
    ).length
    const totalActivity = point.completed + habitChecks
    if (totalActivity > 0 && (!bestDay || totalActivity > bestDay.score)) {
      bestDay = {
        label:
          point.dateKey === todayKey
            ? 'Today'
            : `${point.label} (${formatMonthDayLabel(point.dateKey)})`,
        score: totalActivity,
      }
    }
  }

  if (bestDay) {
    insights.push({
      id: 'insight-productive-day',
      title: 'Most Productive Day',
      description: `${bestDay.label} leads the past 7 days with ${bestDay.score} completed tasks and habit check-ins.`,
      tone: 'lavender',
    })
  }

  // 2. Most consistent habit (only when at least 1 habit has check-ins)
  const topHabit = consistentHabits[0]
  if (topHabit && topHabit.checkInsInRange > 0) {
    insights.push({
      id: 'insight-consistent-habit',
      title: 'Most Consistent Habit',
      description: `"${topHabit.name}" is at ${topHabit.rate}% consistency in this range with a ${topHabit.currentStreak}-day active streak.`,
      tone: 'mint',
    })
  }

  // 3. Task completion trend observation (only when tasks exist in range)
  if (tasksInRange.length >= 2) {
    const completedCount = tasksInRange.filter((task) => task.completed).length
    insights.push({
      id: 'insight-task-trend',
      title:
        taskCompletionRate >= 70
          ? 'Strong Task Momentum'
          : taskCompletionRate >= 40
            ? 'Steady Task Progress'
            : 'Room to Build Task Momentum',
      description: `You have completed ${completedCount} of ${tasksInRange.length} tasks (${taskCompletionRate}%) in the selected timeframe.`,
      tone: taskCompletionRate >= 70 ? 'mint' : 'blue',
    })
  }

  // 4. Overdue task warning (only when overdue tasks > 0)
  if (overdueCount > 0) {
    const highPriorityOverdue = tasksInRange.filter(
      (task) => isTaskOverdue(task, todayKey) && task.priority === 'high',
    ).length
    insights.push({
      id: 'insight-overdue',
      title: 'Overdue Attention Needed',
      description:
        highPriorityOverdue > 0
          ? `${overdueCount} task${overdueCount === 1 ? ' is' : 's are'} overdue, including ${highPriorityOverdue} high-priority item${highPriorityOverdue === 1 ? '' : 's'}.`
          : `You have ${overdueCount} overdue task${overdueCount === 1 ? '' : 's'} — clearing ${overdueCount === 1 ? 'it' : 'them'} first will lift your score.`,
      tone: 'peach',
    })
  }

  // 5. Habits needing consistency (only when habits exist and at least one is < 50%)
  const needsFocusHabit = [...consistentHabits]
    .reverse()
    .find((habit) => habit.rate < 50)
  if (habits.length > 0 && needsFocusHabit) {
    insights.push({
      id: 'insight-habit-focus',
      title: 'Habit Opportunity',
      description: `"${needsFocusHabit.name}" is at ${needsFocusHabit.rate}% consistency — a quick check-in today will help rebuild momentum.`,
      tone: 'peach',
    })
  }

  return insights
}

/**
 * Computes the complete AnalyticsSummary from shared Task, Habit, and Event data.
 */
export function computeAnalyticsSummary(
  tasks: Task[],
  habits: Habit[],
  events: CalendarEvent[],
  range: AnalyticsDateRange,
  todayKey = getTodayDateKey(),
): AnalyticsSummary {
  const startKey = getRangeStartKey(range, tasks, habits, todayKey)
  const rangeDays = countDaysInclusive(startKey, todayKey)

  const tasksInRange =
    range === 'all'
      ? tasks
      : tasks.filter((task) => {
          if (task.dueDate >= startKey) return true
          if (task.createdAt) {
            return toLocalDateKey(new Date(task.createdAt)) >= startKey
          }
          return false
        })

  const totalTasks = tasksInRange.length
  const completedTasks = tasksInRange.filter((task) => task.completed).length
  const pendingTasks = totalTasks - completedTasks
  const overdueTasks = tasksInRange.filter((task) =>
    isTaskOverdue(task, todayKey),
  ).length
  const taskCompletionRate = safePercent(completedTasks, totalTasks)

  // Habit consistency across the selected range
  let totalHabitCheckIns = 0
  let totalExpectedCheckIns = 0
  let bestCurrentStreak = 0
  let bestLongestStreak = 0

  const consistentHabits: HabitConsistencySummary[] = habits
    .map((habit) => {
      const checkInsInRange = habit.completedDates.filter(
        (d) => d >= startKey && d <= todayKey,
      ).length
      const expected = Math.max(
        1,
        Math.round((habit.targetDaysPerWeek / 7) * rangeDays),
      )
      const rate = safePercent(checkInsInRange, expected)
      const currentStreak = calculateCurrentStreak(habit.completedDates, todayKey)
      const longestStreak = calculateLongestStreak(habit.completedDates, todayKey)

      totalHabitCheckIns += Math.min(checkInsInRange, expected)
      totalExpectedCheckIns += expected
      bestCurrentStreak = Math.max(bestCurrentStreak, currentStreak)
      bestLongestStreak = Math.max(bestLongestStreak, longestStreak)

      return {
        id: habit.id,
        name: habit.name,
        category: habit.category,
        rate,
        checkInsInRange,
        currentStreak,
        longestStreak,
      }
    })
    .sort((a, b) => b.rate - a.rate || b.currentStreak - a.currentStreak)

  const habitCompletionRate = safePercent(
    totalHabitCheckIns,
    totalExpectedCheckIns,
  )

  const dailyTaskTrends = calculateDailyTaskTrends(tasks, todayKey)
  const weeklyProductivitySeries = calculateLastFourWeeksProductivity(
    tasks,
    habits,
    todayKey,
  )
  const weeklyProductivityScore =
    weeklyProductivitySeries[weeklyProductivitySeries.length - 1]?.score ?? 0

  const habitTrendSeries = calculateHabitTrendSeries(
    habits,
    range,
    startKey,
    todayKey,
  )

  const priorityDistribution: PriorityDistributionPoint[] = [
    {
      priority: 'High',
      count: tasksInRange.filter((t) => t.priority === 'high').length,
      fill: '#FDBA9A',
    },
    {
      priority: 'Medium',
      count: tasksInRange.filter((t) => t.priority === 'medium').length,
      fill: '#A78BFA',
    },
    {
      priority: 'Low',
      count: tasksInRange.filter((t) => t.priority === 'low').length,
      fill: '#93C5FD',
    },
  ]

  const taskStatusSplit: TaskStatusSplitPoint[] = [
    { name: 'Completed', value: completedTasks, fill: '#6EE7B7' },
    { name: 'Pending', value: pendingTasks, fill: '#A78BFA' },
  ]

  const upcomingTaskDeadlines: UpcomingDeadlineItem[] = tasks
    .filter((task) => !task.completed && task.dueDate >= todayKey)
    .map((task) => ({
      id: task.id,
      title: task.title,
      dateKey: task.dueDate,
      time: task.dueTime,
      kind: 'task' as const,
      badgeLabel:
        task.priority === 'high'
          ? 'High Priority'
          : task.priority === 'medium'
            ? 'Medium'
            : 'Low',
      accent:
        task.priority === 'high'
          ? ('peach' as const)
          : task.priority === 'medium'
            ? ('lavender' as const)
            : ('blue' as const),
    }))

  const upcomingEventDeadlines: UpcomingDeadlineItem[] = events
    .filter((event) => event.date >= todayKey)
    .map((event) => ({
      id: event.id,
      title: event.title,
      dateKey: event.date,
      time: event.startTime,
      kind: 'event' as const,
      badgeLabel: event.category,
      accent: event.accent,
    }))

  const upcomingDeadlines = [...upcomingTaskDeadlines, ...upcomingEventDeadlines]
    .sort((a, b) => {
      const dateDiff = a.dateKey.localeCompare(b.dateKey)
      if (dateDiff !== 0) return dateDiff
      return (a.time ?? '23:59').localeCompare(b.time ?? '23:59')
    })
    .slice(0, 6)

  const insights = buildProductivityInsights({
    tasksInRange,
    overdueCount: overdueTasks,
    dailyTaskTrends,
    habits,
    consistentHabits,
    taskCompletionRate,
    todayKey,
  })

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    overdueTasks,
    taskCompletionRate,
    habitCompletionRate,
    bestCurrentStreak,
    bestLongestStreak,
    weeklyProductivityScore,
    dailyTaskTrends,
    weeklyProductivitySeries,
    habitTrendSeries,
    priorityDistribution,
    taskStatusSplit,
    consistentHabits,
    upcomingDeadlines,
    insights,
  }
}
