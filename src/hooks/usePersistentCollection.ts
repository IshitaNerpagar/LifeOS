import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  loadInitialCollection,
  readRawStorage,
  removeStorageKey,
  STORAGE_KEYS,
  writeStorageJson,
} from '../utils/storage'

export interface UsePersistentCollectionOptions<T extends { id: string }> {
  storageKey: string
  seedData: T[]
  validateItem: (item: unknown) => item is T
}

/**
 * Manages a collection in React state backed by browser localStorage.
 * Avoids unnecessary writes on initial mount and handles StrictMode cleanly.
 */
export function usePersistentCollection<T extends { id: string }>({
  storageKey,
  seedData,
  validateItem,
}: UsePersistentCollectionOptions<T>) {
  const [items, setItems] = useState<T[]>(
    () => loadInitialCollection(storageKey, seedData, validateItem).items,
  )

  const lastSavedJsonRef = useRef<string | null>(null)
  const skipNextWriteRef = useRef(false)

  const demoIds = useMemo(() => new Set(seedData.map((item) => item.id)), [seedData])

  useEffect(() => {
    if (skipNextWriteRef.current) {
      skipNextWriteRef.current = false
      return
    }

    const serialized = JSON.stringify(items)

    if (lastSavedJsonRef.current === null) {
      lastSavedJsonRef.current = readRawStorage(storageKey) ?? serialized
      return
    }

    if (serialized === lastSavedJsonRef.current) return

    removeStorageKey(STORAGE_KEYS.CLEARED)
    if (writeStorageJson(storageKey, items)) {
      lastSavedJsonRef.current = serialized
    }
  }, [items, storageKey])

  const clearDemoItems = useCallback(() => {
    skipNextWriteRef.current = true
    setItems((prev) => {
      const customOnly = prev.filter((item) => !demoIds.has(item.id))
      writeStorageJson(storageKey, customOnly)
      lastSavedJsonRef.current = JSON.stringify(customOnly)
      return customOnly
    })
  }, [demoIds, storageKey])

  const clearAllItems = useCallback(() => {
    skipNextWriteRef.current = true
    removeStorageKey(storageKey)
    lastSavedJsonRef.current = '[]'
    setItems([])
  }, [storageKey])

  const restoreDemoItems = useCallback(() => {
    skipNextWriteRef.current = true
    removeStorageKey(STORAGE_KEYS.CLEARED)
    writeStorageJson(storageKey, seedData)
    lastSavedJsonRef.current = JSON.stringify(seedData)
    setItems(seedData)
  }, [seedData, storageKey])

  return {
    items,
    setItems,
    clearDemoItems,
    clearAllItems,
    restoreDemoItems,
  }
}
