import type { CalendarEvent } from '../types/event'
import type { Habit } from '../types/habit'
import type { Task } from '../types/task'
import { readStorageJson, STORAGE_KEYS } from './storage'

export function getMigrationDoneKey(userId: string): string {
  return `lifeos:migrated:${userId}:v1`
}

export function hasPendingLocalMigration(userId: string): boolean {
  if (typeof window === 'undefined' || !userId) return false
  const alreadyDone = readStorageJson<boolean>(
    getMigrationDoneKey(userId),
    false,
    (v): v is boolean => typeof v === 'boolean',
  ).data
  if (alreadyDone) return false

  const localTasks = readStorageJson<Task[]>(
    STORAGE_KEYS.TASKS,
    [],
    Array.isArray,
  ).data
  const localHabits = readStorageJson<Habit[]>(
    STORAGE_KEYS.HABITS,
    [],
    Array.isArray,
  ).data
  const localEvents = readStorageJson<CalendarEvent[]>(
    STORAGE_KEYS.EVENTS,
    [],
    Array.isArray,
  ).data

  return (
    localTasks.length > 0 || localHabits.length > 0 || localEvents.length > 0
  )
}
