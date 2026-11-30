import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { INITIAL_HABITS } from '../data/dashboardData'
import { useAuth } from '../hooks/useAuth'
import { usePersistentCollection } from '../hooks/usePersistentCollection'
import {
  createHabitRemote,
  deleteHabitRemote,
  fetchHabitsRemote,
  setHabitDateCompletionRemote,
  updateHabitRemote,
} from '../services/cloudDataService'
import type { Habit, HabitInput, HabitStatisticsData } from '../types/habit'
import {
  calculateHabitStatistics,
  isFutureDateKey,
  toggleDateCompletion,
} from '../utils/habitCalculations'
import { STORAGE_KEYS } from '../utils/storage'
import { getTodayDateKey } from '../utils/taskUtils'
import { HabitContext, type HabitContextValue } from './habitContextDef'

function createHabitId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `habit-${crypto.randomUUID()}`
  }
  return `habit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function isValidHabit(item: unknown): item is Habit {
  if (!item || typeof item !== 'object') return false
  const candidate = item as Record<string, unknown>
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.category === 'string' &&
    typeof candidate.targetDaysPerWeek === 'number' &&
    Array.isArray(candidate.completedDates) &&
    candidate.completedDates.every((d) => typeof d === 'string')
  )
}

/**
 * Provides shared habit state backed by Supabase when authenticated or localStorage in local mode.
 */
export function HabitProvider({ children }: { children: ReactNode }) {
  const { user, isConfigured } = useAuth()
  const isCloudMode = Boolean(isConfigured && user)

  const {
    items: localHabits,
    setItems: setLocalHabits,
    clearDemoItems: clearDemoHabits,
    clearAllItems: clearAllHabits,
    restoreDemoItems: restoreDemoHabits,
  } = usePersistentCollection<Habit>({
    storageKey: STORAGE_KEYS.HABITS,
    seedData: INITIAL_HABITS,
    validateItem: isValidHabit,
  })

  const [cloudHabits, setCloudHabits] = useState<Habit[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  const inFlightKeysRef = useRef<Set<string>>(new Set())

  const refreshHabits = useCallback(async () => {
    if (!user || !isConfigured) return
    setIsLoading(true)
    setSyncError(null)
    try {
      const remoteHabits = await fetchHabitsRemote(user.id)
      setCloudHabits(remoteHabits)
    } catch (error) {
      setSyncError(
        error instanceof Error ? error.message : 'Failed to load cloud habits.',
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
        const remoteHabits = await fetchHabitsRemote(user.id)
        if (!active) return
        setCloudHabits(remoteHabits)
        setSyncError(null)
      } catch (error) {
        if (!active) return
        setSyncError(
          error instanceof Error ? error.message : 'Failed to load cloud habits.',
        )
      } finally {
        if (active) setIsLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [isCloudMode, user])

  const habits = isCloudMode ? cloudHabits : localHabits
  const effectiveLoading = isCloudMode ? isLoading : false
  const effectiveError = isCloudMode ? syncError : null

  const stats = useMemo<HabitStatisticsData>(
    () => calculateHabitStatistics(habits, getTodayDateKey()),
    [habits],
  )

  const addHabit = useCallback(
    async (input: HabitInput): Promise<Habit | null> => {
      if (isCloudMode && user) {
        const opKey = `add-habit:${input.name.trim()}`
        if (inFlightKeysRef.current.has(opKey)) return null
        inFlightKeysRef.current.add(opKey)
        setSyncError(null)
        try {
          const created = await createHabitRemote(user.id, input)
          setCloudHabits((prev) => [created, ...prev])
          return created
        } catch (error) {
          setSyncError(
            error instanceof Error ? error.message : 'Failed to create habit.',
          )
          return null
        } finally {
          inFlightKeysRef.current.delete(opKey)
        }
      }

      const newHabit: Habit = {
        id: createHabitId(),
        name: input.name.trim(),
        description: input.description.trim(),
        category: input.category,
        targetDaysPerWeek: input.targetDaysPerWeek,
        goalTarget: input.goalTarget?.trim() || undefined,
        accent: input.accent,
        completedDates: [],
        createdAt: new Date().toISOString(),
      }
      setLocalHabits((prev) => [newHabit, ...prev])
      return newHabit
    },
    [isCloudMode, user, setLocalHabits],
  )

  const updateHabit = useCallback(
    async (habitId: string, input: HabitInput) => {
      if (isCloudMode && user) {
        const opKey = `update-habit:${habitId}`
        if (inFlightKeysRef.current.has(opKey)) return
        inFlightKeysRef.current.add(opKey)
        setSyncError(null)
        try {
          await updateHabitRemote(user.id, habitId, input)
          setCloudHabits((prev) =>
            prev.map((habit) =>
              habit.id === habitId
                ? {
                    ...habit,
                    name: input.name.trim(),
                    description: input.description.trim(),
                    category: input.category,
                    targetDaysPerWeek: input.targetDaysPerWeek,
                    goalTarget: input.goalTarget?.trim() || undefined,
                    accent: input.accent,
                  }
                : habit,
            ),
          )
        } catch (error) {
          setSyncError(
            error instanceof Error ? error.message : 'Failed to update habit.',
          )
        } finally {
          inFlightKeysRef.current.delete(opKey)
        }
        return
      }

      setLocalHabits((prev) =>
        prev.map((habit) =>
          habit.id === habitId
            ? {
                ...habit,
                name: input.name.trim(),
                description: input.description.trim(),
                category: input.category,
                targetDaysPerWeek: input.targetDaysPerWeek,
                goalTarget: input.goalTarget?.trim() || undefined,
                accent: input.accent,
              }
            : habit,
        ),
      )
    },
    [isCloudMode, user, setLocalHabits],
  )

  const deleteHabit = useCallback(
    async (habitId: string) => {
      if (isCloudMode && user) {
        const opKey = `delete-habit:${habitId}`
        if (inFlightKeysRef.current.has(opKey)) return
        inFlightKeysRef.current.add(opKey)
        setSyncError(null)
        try {
          await deleteHabitRemote(user.id, habitId)
          setCloudHabits((prev) => prev.filter((habit) => habit.id !== habitId))
        } catch (error) {
          setSyncError(
            error instanceof Error ? error.message : 'Failed to delete habit.',
          )
        } finally {
          inFlightKeysRef.current.delete(opKey)
        }
        return
      }

      setLocalHabits((prev) => prev.filter((habit) => habit.id !== habitId))
    },
    [isCloudMode, user, setLocalHabits],
  )

  const toggleHabitDate = useCallback(
    async (habitId: string, dateKey: string) => {
      const todayKey = getTodayDateKey()
      if (isFutureDateKey(dateKey, todayKey)) return

      if (isCloudMode && user) {
        const target = cloudHabits.find((h) => h.id === habitId)
        if (!target) return
        const opKey = `toggle-habit:${habitId}:${dateKey}`
        if (inFlightKeysRef.current.has(opKey)) return
        inFlightKeysRef.current.add(opKey)
        setSyncError(null)

        const willComplete = !target.completedDates.includes(dateKey)
        try {
          await setHabitDateCompletionRemote(
            user.id,
            habitId,
            dateKey,
            willComplete,
          )
          setCloudHabits((prev) =>
            prev.map((habit) =>
              habit.id === habitId
                ? {
                    ...habit,
                    completedDates: toggleDateCompletion(
                      habit.completedDates,
                      dateKey,
                      todayKey,
                    ),
                  }
                : habit,
            ),
          )
        } catch (error) {
          setSyncError(
            error instanceof Error
              ? error.message
              : 'Failed to save habit check-in.',
          )
        } finally {
          inFlightKeysRef.current.delete(opKey)
        }
        return
      }

      setLocalHabits((prev) =>
        prev.map((habit) =>
          habit.id === habitId
            ? {
                ...habit,
                completedDates: toggleDateCompletion(
                  habit.completedDates,
                  dateKey,
                  todayKey,
                ),
              }
            : habit,
        ),
      )
    },
    [isCloudMode, user, cloudHabits, setLocalHabits],
  )

  const value = useMemo<HabitContextValue>(
    () => ({
      habits,
      stats,
      isLoading: effectiveLoading,
      syncError: effectiveError,
      syncMode: isCloudMode ? 'cloud' : 'local',
      addHabit,
      updateHabit,
      deleteHabit,
      toggleHabitDate,
      refreshHabits,
      clearDemoHabits,
      clearAllHabits,
      restoreDemoHabits,
    }),
    [
      habits,
      stats,
      effectiveLoading,
      effectiveError,
      isCloudMode,
      addHabit,
      updateHabit,
      deleteHabit,
      toggleHabitDate,
      refreshHabits,
      clearDemoHabits,
      clearAllHabits,
      restoreDemoHabits,
    ],
  )

  return (
    <HabitContext.Provider value={value}>{children}</HabitContext.Provider>
  )
}
