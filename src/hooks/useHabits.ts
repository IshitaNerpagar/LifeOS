import { useContext } from 'react'
import { HabitContext, type HabitContextValue } from '../context/habitContextDef'

/**
 * Custom hook to access shared LifeOS habits, check-in toggles, and statistics.
 */
export function useHabits(): HabitContextValue {
  const context = useContext(HabitContext)
  if (!context) {
    throw new Error('useHabits must be used inside a <HabitProvider>.')
  }
  return context
}
