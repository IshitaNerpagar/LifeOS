import type { AccentTone } from './dashboard'

export type HabitCategory =
  | 'Health'
  | 'Fitness'
  | 'Study'
  | 'Personal'
  | 'Productivity'

export interface Habit {
  id: string
  name: string
  description: string
  category: HabitCategory
  /** Target number of completed days per week (1–7) */
  targetDaysPerWeek: number
  /** Optional daily goal label, e.g. "30 minutes" or "8 glasses" */
  goalTarget?: string
  accent: AccentTone
  /** Unique local calendar dates (YYYY-MM-DD) when the habit was completed */
  completedDates: string[]
  createdAt: string
}

export interface HabitInput {
  name: string
  description: string
  category: HabitCategory
  targetDaysPerWeek: number
  goalTarget?: string
  accent: AccentTone
}

export interface WeekDayInfo {
  dateKey: string
  dayShort: string
  dayNumber: string
  isToday: boolean
  isFuture: boolean
}

export interface HabitStatisticsData {
  totalActive: number
  completedToday: number
  bestCurrentStreak: number
  weeklyCompletionRate: number
}
