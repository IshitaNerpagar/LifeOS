import type { BadgeVariant } from '../components/ui'
import type {
  Habit,
  HabitCategory,
  HabitStatisticsData,
  WeekDayInfo,
} from '../types/habit'
import { getTodayDateKey, toLocalDateKey } from './taskUtils'

export const HABIT_CATEGORIES: HabitCategory[] = [
  'Health',
  'Fitness',
  'Study',
  'Personal',
  'Productivity',
]

export const HABIT_CATEGORY_BADGE_MAP: Record<HabitCategory, BadgeVariant> = {
  Health: 'mint',
  Fitness: 'peach',
  Study: 'purple',
  Personal: 'lavender',
  Productivity: 'blue',
}

/**
 * Parses a local YYYY-MM-DD key into a Date at local midnight.
 */
export function parseLocalDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1)
}

/**
 * Adds or subtracts whole calendar days from a local YYYY-MM-DD key.
 * Uses local calendar math so month, leap-year, and year boundaries stay exact.
 */
export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const date = parseLocalDateKey(dateKey)
  date.setDate(date.getDate() + deltaDays)
  return toLocalDateKey(date)
}

/**
 * Returns true if dateKey is strictly in the future relative to todayKey.
 */
export function isFutureDateKey(
  dateKey: string,
  todayKey = getTodayDateKey(),
): boolean {
  return dateKey > todayKey
}

/**
 * Returns true if the habit has a completion record for the given dateKey.
 */
export function isHabitCompletedOnDate(habit: Habit, dateKey: string): boolean {
  return habit.completedDates.includes(dateKey)
}

/**
 * Toggles a completion record for dateKey without allowing duplicates or future dates.
 */
export function toggleDateCompletion(
  completedDates: string[],
  dateKey: string,
  todayKey = getTodayDateKey(),
): string[] {
  if (isFutureDateKey(dateKey, todayKey)) {
    return completedDates
  }

  const dateSet = new Set(completedDates)
  if (dateSet.has(dateKey)) {
    dateSet.delete(dateKey)
  } else {
    dateSet.add(dateKey)
  }

  return Array.from(dateSet).sort()
}

/**
 * Calculates consecutive completed days ending today, or yesterday if today is not completed yet.
 * A missed day before yesterday breaks the current streak to 0.
 */
export function calculateCurrentStreak(
  completedDates: string[],
  todayKey = getTodayDateKey(),
): number {
  const validDates = new Set(
    completedDates.filter((dateKey) => dateKey <= todayKey),
  )

  const yesterdayKey = addDaysToDateKey(todayKey, -1)
  let cursor: string

  if (validDates.has(todayKey)) {
    cursor = todayKey
  } else if (validDates.has(yesterdayKey)) {
    cursor = yesterdayKey
  } else {
    return 0
  }

  let streak = 0
  while (validDates.has(cursor)) {
    streak += 1
    cursor = addDaysToDateKey(cursor, -1)
  }

  return streak
}

/**
 * Calculates the longest historical streak of consecutive completed calendar days.
 */
export function calculateLongestStreak(
  completedDates: string[],
  todayKey = getTodayDateKey(),
): number {
  const sortedDates = Array.from(
    new Set(completedDates.filter((dateKey) => dateKey <= todayKey)),
  ).sort()

  if (sortedDates.length === 0) return 0

  let longest = 1
  let currentRun = 1

  for (let i = 1; i < sortedDates.length; i += 1) {
    const expectedNext = addDaysToDateKey(sortedDates[i - 1], 1)
    if (sortedDates[i] === expectedNext) {
      currentRun += 1
      if (currentRun > longest) {
        longest = currentRun
      }
    } else {
      currentRun = 1
    }
  }

  return longest
}

/**
 * Returns total unique completed days recorded for a habit.
 */
export function calculateTotalCompletedDays(completedDates: string[]): number {
  return new Set(completedDates).size
}

/**
 * Generates the Monday–Sunday calendar week for the given weekOffset (0 = current week, -1 = previous week).
 */
export function getWeekDays(
  weekOffset = 0,
  todayKey = getTodayDateKey(),
): WeekDayInfo[] {
  const todayDate = parseLocalDateKey(todayKey)
  const dayOfWeek = todayDate.getDay() // 0 = Sun, 1 = Mon ... 6 = Sat
  const daysSinceMonday = (dayOfWeek + 6) % 7
  const mondayKey = addDaysToDateKey(
    todayKey,
    -daysSinceMonday + weekOffset * 7,
  )

  const weekdayFormatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
  })

  return Array.from({ length: 7 }, (_, index) => {
    const dateKey = addDaysToDateKey(mondayKey, index)
    const parsed = parseLocalDateKey(dateKey)
    return {
      dateKey,
      dayShort: weekdayFormatter.format(parsed),
      dayNumber: String(parsed.getDate()),
      isToday: dateKey === todayKey,
      isFuture: isFutureDateKey(dateKey, todayKey),
    }
  })
}

/**
 * Formats a Monday–Sunday week range label (e.g. "Nov 23 – Nov 29, 2026").
 */
export function formatWeekRangeLabel(weekDays: WeekDayInfo[]): string {
  if (weekDays.length === 0) return ''
  const start = parseLocalDateKey(weekDays[0].dateKey)
  const end = parseLocalDateKey(weekDays[weekDays.length - 1].dateKey)

  const startLabel = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(start)

  const endLabel = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(end)

  return `${startLabel} – ${endLabel}`
}

/**
 * Counts how many days in the given week a habit was completed.
 */
export function countHabitCompletionsInWeek(
  habit: Habit,
  weekDays: WeekDayInfo[],
): number {
  const weekKeySet = new Set(weekDays.map((day) => day.dateKey))
  return habit.completedDates.filter((dateKey) => weekKeySet.has(dateKey)).length
}

/**
 * Calculates a single habit's weekly progress percentage against its weekly frequency target.
 */
export function calculateHabitWeeklyProgress(
  habit: Habit,
  weekDays: WeekDayInfo[],
): { completedInWeek: number; percentage: number } {
  const completedInWeek = countHabitCompletionsInWeek(habit, weekDays)
  const safeTarget = Math.max(1, habit.targetDaysPerWeek)
  const percentage = Math.min(100, Math.round((completedInWeek / safeTarget) * 100))
  return { completedInWeek, percentage }
}

/**
 * Calculates daily completion percentage across all habits for a specific dateKey.
 */
export function calculateDailyCompletionPercentage(
  habits: Habit[],
  dateKey: string,
): number {
  if (habits.length === 0) return 0
  const completedCount = habits.filter((habit) =>
    isHabitCompletedOnDate(habit, dateKey),
  ).length
  return Math.round((completedCount / habits.length) * 100)
}

/**
 * Calculates overall weekly consistency across all habits for a displayed week.
 */
export function calculateWeeklyConsistency(
  habits: Habit[],
  weekDays: WeekDayInfo[],
): { completedCheckIns: number; targetCheckIns: number; percentage: number } {
  if (habits.length === 0) {
    return { completedCheckIns: 0, targetCheckIns: 0, percentage: 0 }
  }

  let completedCheckIns = 0
  let targetCheckIns = 0

  for (const habit of habits) {
    const doneInWeek = countHabitCompletionsInWeek(habit, weekDays)
    completedCheckIns += Math.min(doneInWeek, habit.targetDaysPerWeek)
    targetCheckIns += Math.max(1, habit.targetDaysPerWeek)
  }

  const percentage =
    targetCheckIns > 0
      ? Math.min(100, Math.round((completedCheckIns / targetCheckIns) * 100))
      : 0

  return { completedCheckIns, targetCheckIns, percentage }
}

/**
 * Computes top-level summary statistics for the Habit Tracker and Dashboard.
 */
export function calculateHabitStatistics(
  habits: Habit[],
  todayKey = getTodayDateKey(),
): HabitStatisticsData {
  const totalActive = habits.length
  const completedToday = habits.filter((habit) =>
    isHabitCompletedOnDate(habit, todayKey),
  ).length

  const bestCurrentStreak = habits.reduce((best, habit) => {
    const current = calculateCurrentStreak(habit.completedDates, todayKey)
    return Math.max(best, current)
  }, 0)

  const currentWeekDays = getWeekDays(0, todayKey)
  const { percentage: weeklyCompletionRate } = calculateWeeklyConsistency(
    habits,
    currentWeekDays,
  )

  return {
    totalActive,
    completedToday,
    bestCurrentStreak,
    weeklyCompletionRate,
  }
}
