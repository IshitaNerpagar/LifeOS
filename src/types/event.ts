import type { AccentTone } from './dashboard'

export type EventCategory =
  | 'Work'
  | 'Personal'
  | 'Study'
  | 'Health'
  | 'Deadline'
  | 'Other'

export type CalendarViewMode = 'month' | 'week' | 'day'

export interface CalendarEvent {
  id: string
  title: string
  description: string
  /** Local calendar date in YYYY-MM-DD format */
  date: string
  /** Optional local start time in HH:mm format */
  startTime?: string
  /** Optional local end time in HH:mm format */
  endTime?: string
  category: EventCategory
  location?: string
  accent: AccentTone
  createdAt: string
}

export interface CalendarEventInput {
  title: string
  description: string
  date: string
  startTime?: string
  endTime?: string
  category: EventCategory
  location?: string
  accent: AccentTone
}
