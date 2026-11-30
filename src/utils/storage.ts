export const STORAGE_KEYS = {
  TASKS: 'lifeos:tasks:v1',
  HABITS: 'lifeos:habits:v1',
  EVENTS: 'lifeos:events:v1',
  CLEARED: 'lifeos:cleared:v1',
} as const

export type StorageLoadStatus = 'loaded' | 'missing' | 'corrupted' | 'unavailable'

export interface StorageLoadResult<T> {
  data: T
  status: StorageLoadStatus
  rawJson: string | null
}

/**
 * Checks whether browser localStorage is accessible without throwing.
 */
export function isStorageAvailable(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const testKey = '__lifeos_storage_test__'
    window.localStorage.setItem(testKey, '1')
    window.localStorage.removeItem(testKey)
    return true
  } catch {
    return false
  }
}

/**
 * Safely reads the raw string value for a key from localStorage.
 */
export function readRawStorage(key: string): string | null {
  if (!isStorageAvailable()) return null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

/**
 * Reads and parses JSON from localStorage with optional runtime validation and safe fallback.
 */
export function readStorageJson<T>(
  key: string,
  fallback: T,
  validate?: (value: unknown) => value is T,
): StorageLoadResult<T> {
  if (!isStorageAvailable()) {
    return { data: fallback, status: 'unavailable', rawJson: null }
  }

  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) {
      return { data: fallback, status: 'missing', rawJson: null }
    }

    const parsed: unknown = JSON.parse(raw)
    if (validate && !validate(parsed)) {
      console.warn(`Invalid stored data shape for "${key}". Falling back safely.`)
      return { data: fallback, status: 'corrupted', rawJson: null }
    }

    return { data: parsed as T, status: 'loaded', rawJson: raw }
  } catch (error) {
    console.warn(`Failed to read or parse "${key}" from localStorage.`, error)
    return { data: fallback, status: 'corrupted', rawJson: null }
  }
}

/**
 * Safely serializes and saves JSON data to localStorage.
 */
export function writeStorageJson<T>(key: string, value: T): boolean {
  if (!isStorageAvailable()) return false
  try {
    const serialized = JSON.stringify(value)
    window.localStorage.setItem(key, serialized)
    return true
  } catch (error) {
    console.warn(`Failed to save "${key}" to localStorage.`, error)
    return false
  }
}

/**
 * Safely removes a single key from localStorage.
 */
export function removeStorageKey(key: string): boolean {
  if (!isStorageAvailable()) return false
  try {
    window.localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

/**
 * Loads an initial collection, preferring saved browser data, respecting explicit clear state,
 * and falling back to demo seed data only when no saved state exists yet.
 */
export function loadInitialCollection<T>(
  key: string,
  seedData: T[],
  validateItem: (item: unknown) => item is T,
): { items: T[]; initialRawJson: string | null } {
  const isCleared = readRawStorage(STORAGE_KEYS.CLEARED) === 'true'
  const fallback = isCleared ? [] : seedData

  const result = readStorageJson<T[]>(
    key,
    fallback,
    (value): value is T[] => Array.isArray(value) && value.every(validateItem),
  )

  return {
    items: result.data,
    initialRawJson: result.rawJson,
  }
}

export interface StorageSummary {
  available: boolean
  hasSavedData: boolean
  approxBytes: number
}

/**
 * Summarizes current LifeOS localStorage usage for the Settings page.
 */
export function getLifeOSStorageSummary(): StorageSummary {
  const available = isStorageAvailable()
  if (!available) {
    return { available: false, hasSavedData: false, approxBytes: 0 }
  }

  let approxBytes = 0
  let hasSavedData = false

  for (const key of [STORAGE_KEYS.TASKS, STORAGE_KEYS.HABITS, STORAGE_KEYS.EVENTS]) {
    const raw = readRawStorage(key)
    if (raw !== null) {
      hasSavedData = true
      approxBytes += raw.length * 2
    }
  }

  return { available, hasSavedData, approxBytes }
}
