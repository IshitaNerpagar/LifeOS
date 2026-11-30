import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { INITIAL_EVENTS } from '../data/dashboardData'
import { useAuth } from '../hooks/useAuth'
import { usePersistentCollection } from '../hooks/usePersistentCollection'
import {
  createEventRemote,
  deleteEventRemote,
  fetchEventsRemote,
  updateEventRemote,
} from '../services/cloudDataService'
import type { CalendarEvent, CalendarEventInput } from '../types/event'
import { STORAGE_KEYS } from '../utils/storage'
import { EventContext, type EventContextValue } from './eventContextDef'

function createEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `event-${crypto.randomUUID()}`
  }
  return `event-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function isValidCalendarEvent(item: unknown): item is CalendarEvent {
  if (!item || typeof item !== 'object') return false
  const candidate = item as Record<string, unknown>
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.date === 'string' &&
    typeof candidate.category === 'string'
  )
}

/**
 * Provides independent calendar events backed by Supabase when authenticated or localStorage in local mode.
 */
export function EventProvider({ children }: { children: ReactNode }) {
  const { user, isConfigured } = useAuth()
  const isCloudMode = Boolean(isConfigured && user)

  const {
    items: localEvents,
    setItems: setLocalEvents,
    clearDemoItems: clearDemoEvents,
    clearAllItems: clearAllEvents,
    restoreDemoItems: restoreDemoEvents,
  } = usePersistentCollection<CalendarEvent>({
    storageKey: STORAGE_KEYS.EVENTS,
    seedData: INITIAL_EVENTS,
    validateItem: isValidCalendarEvent,
  })

  const [cloudEvents, setCloudEvents] = useState<CalendarEvent[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  const inFlightKeysRef = useRef<Set<string>>(new Set())

  const refreshEvents = useCallback(async () => {
    if (!user || !isConfigured) return
    setIsLoading(true)
    setSyncError(null)
    try {
      const remoteEvents = await fetchEventsRemote(user.id)
      setCloudEvents(remoteEvents)
    } catch (error) {
      setSyncError(
        error instanceof Error ? error.message : 'Failed to load cloud events.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [user, isConfigured])

  useEffect(() => {
    if (!isCloudMode || !user) return
    let active = true
    void (async () => {
      try {
        const remoteEvents = await fetchEventsRemote(user.id)
        if (!active) return
        setCloudEvents(remoteEvents)
        setSyncError(null)
      } catch (error) {
        if (!active) return
        setSyncError(
          error instanceof Error ? error.message : 'Failed to load cloud events.',
        )
      } finally {
        if (active) setIsLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [isCloudMode, user])

  const events = isCloudMode ? cloudEvents : localEvents
  const effectiveLoading = isCloudMode ? isLoading : false
  const effectiveError = isCloudMode ? syncError : null

  const addEvent = useCallback(
    async (input: CalendarEventInput): Promise<CalendarEvent | null> => {
      if (isCloudMode && user) {
        const opKey = `add-event:${input.title.trim()}:${input.date}:${input.startTime ?? ''}`
        if (inFlightKeysRef.current.has(opKey)) return null
        inFlightKeysRef.current.add(opKey)
        setSyncError(null)
        try {
          const created = await createEventRemote(user.id, input)
          setCloudEvents((prev) => [...prev, created])
          return created
        } catch (error) {
          setSyncError(
            error instanceof Error ? error.message : 'Failed to create event.',
          )
          return null
        } finally {
          inFlightKeysRef.current.delete(opKey)
        }
      }

      const newEvent: CalendarEvent = {
        id: createEventId(),
        title: input.title.trim(),
        description: input.description.trim(),
        date: input.date,
        startTime: input.startTime || undefined,
        endTime: input.endTime || undefined,
        category: input.category,
        location: input.location?.trim() || undefined,
        accent: input.accent,
        createdAt: new Date().toISOString(),
      }

      setLocalEvents((prev) => [...prev, newEvent])
      return newEvent
    },
    [isCloudMode, user, setLocalEvents],
  )

  const updateEvent = useCallback(
    async (eventId: string, input: CalendarEventInput) => {
      if (isCloudMode && user) {
        const opKey = `update-event:${eventId}`
        if (inFlightKeysRef.current.has(opKey)) return
        inFlightKeysRef.current.add(opKey)
        setSyncError(null)
        try {
          const updated = await updateEventRemote(user.id, eventId, input)
          setCloudEvents((prev) =>
            prev.map((event) => (event.id === eventId ? updated : event)),
          )
        } catch (error) {
          setSyncError(
            error instanceof Error ? error.message : 'Failed to update event.',
          )
        } finally {
          inFlightKeysRef.current.delete(opKey)
        }
        return
      }

      setLocalEvents((prev) =>
        prev.map((event) =>
          event.id === eventId
            ? {
                ...event,
                title: input.title.trim(),
                description: input.description.trim(),
                date: input.date,
                startTime: input.startTime || undefined,
                endTime: input.endTime || undefined,
                category: input.category,
                location: input.location?.trim() || undefined,
                accent: input.accent,
              }
            : event,
        ),
      )
    },
    [isCloudMode, user, setLocalEvents],
  )

  const deleteEvent = useCallback(
    async (eventId: string) => {
      if (isCloudMode && user) {
        const opKey = `delete-event:${eventId}`
        if (inFlightKeysRef.current.has(opKey)) return
        inFlightKeysRef.current.add(opKey)
        setSyncError(null)
        try {
          await deleteEventRemote(user.id, eventId)
          setCloudEvents((prev) => prev.filter((event) => event.id !== eventId))
        } catch (error) {
          setSyncError(
            error instanceof Error ? error.message : 'Failed to delete event.',
          )
        } finally {
          inFlightKeysRef.current.delete(opKey)
        }
        return
      }

      setLocalEvents((prev) => prev.filter((event) => event.id !== eventId))
    },
    [isCloudMode, user, setLocalEvents],
  )

  const value = useMemo<EventContextValue>(
    () => ({
      events,
      isLoading: effectiveLoading,
      syncError: effectiveError,
      syncMode: isCloudMode ? 'cloud' : 'local',
      addEvent,
      updateEvent,
      deleteEvent,
      refreshEvents,
      clearDemoEvents,
      clearAllEvents,
      restoreDemoEvents,
    }),
    [
      events,
      effectiveLoading,
      effectiveError,
      isCloudMode,
      addEvent,
      updateEvent,
      deleteEvent,
      refreshEvents,
      clearDemoEvents,
      clearAllEvents,
      restoreDemoEvents,
    ],
  )

  return <EventContext.Provider value={value}>{children}</EventContext.Provider>
}
