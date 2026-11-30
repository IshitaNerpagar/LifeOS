import type { BadgeVariant } from '../components/ui'
import type { EventCategory } from '../types/event'
import { addDaysToDateKey, parseLocalDateKey } from './habitCalculations'
import { formatTime24To12, getTodayDateKey, toLocalDateKey } from './taskUtils'

export const EVENT_CATEGORIES: EventCategory[] = [
  'Work',
  'Study',
  'Health',
  'Personal',
  'Deadline',
  'Other',
]

export const EVENT_CATEGORY_BADGE_MAP: Record<EventCategory, BadgeVariant> = {
  Work: 'blue',
  Study: 'purple',
  Health: 'mint',
  Personal: 'lavender',
  Deadline: 'peach',
  Other: 'neutral',
}

export interface MonthDayCell {
  dateKey: string
  dayNumber: number
  isCurrentMonth: boolean
  isToday: boolean
}

/**
 * Generates a Monday-first calendar grid (35 or 42 cells) for the month containing referenceDateKey.
 */
export function getMonthGridDays(
  referenceDateKey: string,
  todayKey = getTodayDateKey(),
): MonthDayCell[] {
  const refDate = parseLocalDateKey(referenceDateKey)
  const year = refDate.getFullYear()
  const month = refDate.getMonth()

  const firstOfMonth = new Date(year, month, 1)
  const lastOfMonth = new Date(year, month + 1, 0)
  const firstWeekdayMonStart = (firstOfMonth.getDay() + 6) % 7
  const totalDaysInMonth = lastOfMonth.getDate()

  const totalCells = Math.ceil((firstWeekdayMonStart + totalDaysInMonth) / 7) * 7
  const firstGridKey = addDaysToDateKey(
    toLocalDateKey(firstOfMonth),
    -firstWeekdayMonStart,
  )

  return Array.from({ length: totalCells }, (_, index) => {
    const dateKey = addDaysToDateKey(firstGridKey, index)
    const parsed = parseLocalDateKey(dateKey)
    return {
      dateKey,
      dayNumber: parsed.getDate(),
      isCurrentMonth: parsed.getMonth() === month && parsed.getFullYear() === year,
      isToday: dateKey === todayKey,
    }
  })
}

/**
 * Generates the 7 Monday–Sunday days for the week containing referenceDateKey.
 */
export function getWeekDaysForDate(
  referenceDateKey: string,
  todayKey = getTodayDateKey(),
): Array<{
  dateKey: string
  dayShort: string
  dayNumber: number
  monthShort: string
  isToday: boolean
}> {
  const parsed = parseLocalDateKey(referenceDateKey)
  const daysSinceMonday = (parsed.getDay() + 6) % 7
  const mondayKey = addDaysToDateKey(referenceDateKey, -daysSinceMonday)

  const weekdayFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short' })
  const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'short' })

  return Array.from({ length: 7 }, (_, index) => {
    const dateKey = addDaysToDateKey(mondayKey, index)
    const cellDate = parseLocalDateKey(dateKey)
    return {
      dateKey,
      dayShort: weekdayFmt.format(cellDate),
      dayNumber: cellDate.getDate(),
      monthShort: monthFmt.format(cellDate),
      isToday: dateKey === todayKey,
    }
  })
}

/**
 * Steps a YYYY-MM-DD key forward or backward by whole calendar months, clamping the day if needed.
 */
export function addMonthsToDateKey(dateKey: string, deltaMonths: number): string {
  const date = parseLocalDateKey(dateKey)
  const originalDay = date.getDate()
  date.setDate(1)
  date.setMonth(date.getMonth() + deltaMonths)
  const lastDayOfTargetMonth = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
  ).getDate()
  date.setDate(Math.min(originalDay, lastDayOfTargetMonth))
  return toLocalDateKey(date)
}

export function formatMonthYearLabel(dateKey: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(parseLocalDateKey(dateKey))
}

export function formatFullDateLabel(dateKey: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parseLocalDateKey(dateKey))
}

export function formatShortDateLabel(
  dateKey: string,
  todayKey = getTodayDateKey(),
): string {
  if (dateKey === todayKey) return 'Today'
  if (dateKey === addDaysToDateKey(todayKey, 1)) return 'Tomorrow'
  if (dateKey === addDaysToDateKey(todayKey, -1)) return 'Yesterday'

  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(parseLocalDateKey(dateKey))
}

export function formatEventTimeRange(
  startTime?: string,
  endTime?: string,
): string {
  if (!startTime && !endTime) return 'All day'
  if (startTime && endTime) {
    return `${formatTime24To12(startTime)} – ${formatTime24To12(endTime)}`
  }
  return formatTime24To12(startTime ?? endTime)
}
