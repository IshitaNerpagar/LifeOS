import type { BadgeVariant } from '../components/ui'
import type { Task, TaskCategory, TaskPriority } from '../types/task'

export const TASK_CATEGORIES: TaskCategory[] = ['Study', 'Personal', 'Work', 'Other']

export const PRIORITY_BADGE_MAP: Record<
  TaskPriority,
  { label: string; variant: BadgeVariant; weight: number }
> = {
  high: { label: 'High', variant: 'peach', weight: 3 },
  medium: { label: 'Medium', variant: 'lavender', weight: 2 },
  low: { label: 'Low', variant: 'blue', weight: 1 },
}

export const CATEGORY_BADGE_MAP: Record<TaskCategory, BadgeVariant> = {
  Study: 'purple',
  Personal: 'mint',
  Work: 'blue',
  Other: 'neutral',
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0')
}

/**
 * Formats a Date into a local YYYY-MM-DD key without UTC timezone shifts.
 */
export function toLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${padTwo(date.getMonth() + 1)}-${padTwo(date.getDate())}`
}

/**
 * Returns today's local YYYY-MM-DD string.
 */
export function getTodayDateKey(): string {
  return toLocalDateKey(new Date())
}

/**
 * Returns a local YYYY-MM-DD string offset by a whole number of days from today.
 */
export function offsetDateKey(daysOffset: number): string {
  const date = new Date()
  date.setDate(date.getDate() + daysOffset)
  return toLocalDateKey(date)
}

/**
 * Returns true if the task is incomplete and its due date is strictly before today.
 */
export function isTaskOverdue(task: Task, todayKey = getTodayDateKey()): boolean {
  return !task.completed && Boolean(task.dueDate) && task.dueDate < todayKey
}

/**
 * Formats a 24-hour HH:mm string into 12-hour AM/PM text.
 */
export function formatTime24To12(time24?: string): string {
  if (!time24) return ''
  const [rawHour, rawMinute] = time24.split(':')
  const hour = Number(rawHour)
  const minute = Number(rawMinute)
  if (Number.isNaN(hour) || Number.isNaN(minute)) return time24

  const suffix = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return `${padTwo(hour12)}:${padTwo(minute)} ${suffix}`
}

/**
 * Formats a YYYY-MM-DD due date (plus optional HH:mm time) into a readable label.
 */
export function formatTaskDueDate(dueDate: string, dueTime?: string): string {
  if (!dueDate) return 'No due date'

  const today = getTodayDateKey()
  const yesterday = offsetDateKey(-1)
  const tomorrow = offsetDateKey(1)

  let datePart: string
  if (dueDate === today) {
    datePart = 'Today'
  } else if (dueDate === yesterday) {
    datePart = 'Yesterday'
  } else if (dueDate === tomorrow) {
    datePart = 'Tomorrow'
  } else {
    const [year, month, day] = dueDate.split('-').map(Number)
    const parsed = new Date(year, (month ?? 1) - 1, day ?? 1)
    datePart = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(parsed)
  }

  const timePart = formatTime24To12(dueTime)
  return timePart ? `${datePart} · ${timePart}` : datePart
}
