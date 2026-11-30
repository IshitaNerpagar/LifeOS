import { createContext } from 'react'
import type { Habit, HabitInput, HabitStatisticsData } from '../types/habit'

export interface HabitContextValue {
  habits: Habit[]
  stats: HabitStatisticsData
  isLoading: boolean
  syncError: string | null
  syncMode: 'cloud' | 'local'
  addHabit: (input: HabitInput) => Promise<Habit | null>
  updateHabit: (habitId: string, input: HabitInput) => Promise<void>
  deleteHabit: (habitId: string) => Promise<void>
  toggleHabitDate: (habitId: string, dateKey: string) => Promise<void>
  refreshHabits: () => Promise<void>
  clearDemoHabits: () => void
  clearAllHabits: () => void
  restoreDemoHabits: () => void
}

export const HabitContext = createContext<HabitContextValue | undefined>(
  undefined,
)
