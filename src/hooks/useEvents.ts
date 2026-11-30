import { useContext } from 'react'
import { EventContext, type EventContextValue } from '../context/eventContextDef'

/**
 * Custom hook to access independent LifeOS calendar events and CRUD operations.
 */
export function useEvents(): EventContextValue {
  const context = useContext(EventContext)
  if (!context) {
    throw new Error('useEvents must be used inside an <EventProvider>.')
  }
  return context
}
