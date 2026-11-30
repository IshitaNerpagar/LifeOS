import { createContext } from 'react'
import type { CalendarEvent, CalendarEventInput } from '../types/event'

export interface EventContextValue {
  events: CalendarEvent[]
  isLoading: boolean
  syncError: string | null
  syncMode: 'cloud' | 'local'
  addEvent: (input: CalendarEventInput) => Promise<CalendarEvent | null>
  updateEvent: (eventId: string, input: CalendarEventInput) => Promise<void>
  deleteEvent: (eventId: string) => Promise<void>
  refreshEvents: () => Promise<void>
  clearDemoEvents: () => void
  clearAllEvents: () => void
  restoreDemoEvents: () => void
}

export const EventContext = createContext<EventContextValue | undefined>(
  undefined,
)
