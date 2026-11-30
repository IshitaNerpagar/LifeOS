import type { CalendarEvent } from '../types/event'
import type { Habit } from '../types/habit'
import type { DailyPlanInput, DailyPlanResult, PlannedTimeBlock } from '../types/planner'
import type { Task, TaskPriority } from '../types/task'
import { isHabitCompletedOnDate } from './habitCalculations'

const PRIORITY_RANK: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0')
}

export function timeToMinutes(time24: string): number {
  const [rawHour, rawMinute] = time24.split(':')
  const hour = Number(rawHour)
  const minute = Number(rawMinute)
  if (Number.isNaN(hour) || Number.isNaN(minute)) return 9 * 60
  return Math.max(0, Math.min(23 * 60 + 59, hour * 60 + minute))
}

export function minutesToTime24(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, totalMinutes))
  const hour = Math.floor(clamped / 60)
  const minute = clamped % 60
  return `${padTwo(hour)}:${padTwo(minute)}`
}

interface TimeSlot {
  start: number
  end: number
}

/**
 * Computes free time slots within [windowStart, windowEnd] after subtracting timed events.
 */
function buildFreeTimeSlots(
  windowStart: number,
  windowEnd: number,
  eventsOnDate: CalendarEvent[],
): TimeSlot[] {
  const busy: TimeSlot[] = eventsOnDate
    .filter((event) => Boolean(event.startTime))
    .map((event) => {
      const start = timeToMinutes(event.startTime!)
      const end = event.endTime ? timeToMinutes(event.endTime) : start + 45
      return {
        start: Math.max(windowStart, start),
        end: Math.min(windowEnd, Math.max(start + 15, end)),
      }
    })
    .filter((slot) => slot.end > slot.start)
    .sort((a, b) => a.start - b.start)

  const free: TimeSlot[] = []
  let cursor = windowStart

  for (const block of busy) {
    if (block.start > cursor) {
      free.push({ start: cursor, end: block.start })
    }
    cursor = Math.max(cursor, block.end)
  }

  if (cursor < windowEnd) {
    free.push({ start: cursor, end: windowEnd })
  }

  return free
}

/**
 * Generates a non-overlapping daily schedule strictly from real tasks, habits, and calendar events.
 */
export function generateFallbackDailyPlan(
  tasks: Task[],
  habits: Habit[],
  events: CalendarEvent[],
  input: DailyPlanInput,
): DailyPlanResult {
  const { targetDate, startTime, availableMinutes, includeHabits, shuffleSeed } = input
  const windowStart = timeToMinutes(startTime)
  const windowEnd = Math.min(23 * 60 + 45, windowStart + Math.max(30, availableMinutes))

  const eventsOnDate = events.filter((event) => event.date === targetDate)
  const freeSlots = buildFreeTimeSlots(windowStart, windowEnd, eventsOnDate)

  // Only schedule actual pending tasks from TaskContext
  const pendingTasks = tasks
    .filter((task) => !task.completed)
    .sort((a, b) => {
      const aUrgency = a.dueDate <= targetDate ? 1 : 0
      const bUrgency = b.dueDate <= targetDate ? 1 : 0
      if (aUrgency !== bUrgency) return bUrgency - aUrgency

      const priorityDiff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority]
      if (priorityDiff !== 0) return priorityDiff

      const dateDiff = a.dueDate.localeCompare(b.dueDate)
      if (dateDiff !== 0) return dateDiff

      return shuffleSeed % 2 === 1
        ? b.title.localeCompare(a.title)
        : a.title.localeCompare(b.title)
    })

  // Incomplete habits for targetDate
  const incompleteHabits = includeHabits
    ? habits.filter((habit) => !isHabitCompletedOnDate(habit, targetDate))
    : []

  interface CandidateItem {
    kind: 'task' | 'habit'
    sourceId: string
    title: string
    durationMinutes: number
    priority?: TaskPriority
    category: Task['category'] | Habit['category']
    dueDate?: string
    reason: string
  }

  const candidates: CandidateItem[] = [
    ...pendingTasks.map((task) => ({
      kind: 'task' as const,
      sourceId: task.id,
      title: task.title,
      durationMinutes: task.estimatedMinutes ?? 30,
      priority: task.priority,
      category: task.category,
      dueDate: task.dueDate,
      reason:
        task.dueDate < targetDate
          ? 'Overdue task · prioritize first'
          : task.dueDate === targetDate
            ? `${task.priority === 'high' ? 'High priority · ' : ''}Due today`
            : `${task.priority} priority upcoming task`,
    })),
    ...incompleteHabits.map((habit) => ({
      kind: 'habit' as const,
      sourceId: habit.id,
      title: habit.name,
      durationMinutes: 25,
      category: habit.category,
      reason: habit.goalTarget
        ? `Daily habit routine (${habit.goalTarget})`
        : 'Daily habit check-in',
    })),
  ]

  const blocks: PlannedTimeBlock[] = []
  let remainingBudget = Math.max(30, availableMinutes)
  let slotIndex = 0
  let slotCursor = freeSlots[0]?.start ?? windowStart

  for (const item of candidates) {
    if (remainingBudget < 15) break
    const desiredDuration = Math.min(item.durationMinutes, remainingBudget)

    // Find next free slot large enough for at least 15 minutes (or desiredDuration)
    while (slotIndex < freeSlots.length) {
      const currentSlot = freeSlots[slotIndex]
      if (slotCursor < currentSlot.start) {
        slotCursor = currentSlot.start
      }
      const availableInSlot = currentSlot.end - slotCursor
      if (availableInSlot >= desiredDuration) {
        break
      }
      slotIndex += 1
      slotCursor = freeSlots[slotIndex]?.start ?? windowEnd
    }

    if (slotIndex >= freeSlots.length) {
      break
    }

    const startMin = slotCursor
    const endMin = startMin + desiredDuration
    slotCursor = endMin + 5 // 5-minute transition buffer between focus blocks
    remainingBudget -= desiredDuration

    blocks.push({
      id: `plan-${item.kind}-${item.sourceId}`,
      kind: item.kind,
      sourceId: item.sourceId,
      title: item.title,
      startTime: minutesToTime24(startMin),
      endTime: minutesToTime24(endMin),
      durationMinutes: desiredDuration,
      priority: item.priority,
      category: item.category,
      dueDate: item.dueDate,
      reason: item.reason,
      completed: false,
    })
  }

  const totalPlannedMinutes = blocks.reduce(
    (sum, block) => sum + block.durationMinutes,
    0,
  )
  const unscheduledCount = Math.max(0, candidates.length - blocks.length)

  const note =
    blocks.length === 0
      ? 'No pending tasks or incomplete habits fit inside your selected free window today.'
      : eventsOnDate.length > 0
        ? `Scheduled ${blocks.length} focus block${blocks.length === 1 ? '' : 's'} around ${eventsOnDate.length} existing calendar event${eventsOnDate.length === 1 ? '' : 's'} using the Smart Fallback Planner.`
        : `Scheduled ${blocks.length} focus block${blocks.length === 1 ? '' : 's'} prioritized by due date and urgency using the Smart Fallback Planner.`

  return {
    source: 'fallback',
    targetDate,
    blocks,
    totalPlannedMinutes,
    unscheduledCount,
    existingEventsCount: eventsOnDate.length,
    note,
  }
}
