import { useState } from 'react'
import { CheckCircle2, CloudUpload, X } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useEvents } from '../../hooks/useEvents'
import { useHabits } from '../../hooks/useHabits'
import { useTasks } from '../../hooks/useTasks'
import { INITIAL_EVENTS, INITIAL_HABITS, INITIAL_TASKS } from '../../data/dashboardData'
import { migrateLocalDataToCloud } from '../../services/cloudDataService'
import type { CalendarEvent } from '../../types/event'
import type { Habit } from '../../types/habit'
import type { Task } from '../../types/task'
import {
  getMigrationDoneKey,
  hasPendingLocalMigration,
} from '../../utils/migration'
import {
  readStorageJson,
  STORAGE_KEYS,
  writeStorageJson,
} from '../../utils/storage'
import { Button } from '../ui'

/**
 * Prompts a newly signed-in user to safely import existing localStorage items into their cloud account.
 */
export function MigrationBanner() {
  const { user, isConfigured } = useAuth()
  const { refreshTasks } = useTasks()
  const { refreshHabits } = useHabits()
  const { refreshEvents } = useEvents()

  const [dismissed, setDismissed] = useState(false)
  const [migrating, setMigrating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  if (!isConfigured || !user || dismissed) return null
  if (!successMsg && !hasPendingLocalMigration(user.id)) return null

  const handleImport = async () => {
    setMigrating(true)
    setError(null)
    try {
      const localTasks = readStorageJson<Task[]>(
        STORAGE_KEYS.TASKS,
        INITIAL_TASKS,
        Array.isArray,
      ).data
      const localHabits = readStorageJson<Habit[]>(
        STORAGE_KEYS.HABITS,
        INITIAL_HABITS,
        Array.isArray,
      ).data
      const localEvents = readStorageJson<CalendarEvent[]>(
        STORAGE_KEYS.EVENTS,
        INITIAL_EVENTS,
        Array.isArray,
      ).data

      const result = await migrateLocalDataToCloud(user.id, {
        tasks: localTasks,
        habits: localHabits,
        events: localEvents,
      })

      // Mark migration complete ONLY after cloud writes succeed; keep localStorage intact
      writeStorageJson(getMigrationDoneKey(user.id), true)
      await Promise.all([refreshTasks(), refreshHabits(), refreshEvents()])
      setSuccessMsg(
        `Imported ${result.importedTasks} tasks, ${result.importedHabits} habits, and ${result.importedEvents} events to your cloud account. Local copy kept safely as backup.`,
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not import local data. Your local data remains untouched.',
      )
    } finally {
      setMigrating(false)
    }
  }

  return (
    <div className="mb-6 rounded-2xl border border-lavender/60 bg-[var(--color-lavender-soft)]/80 p-4 shadow-2xs">
      {successMsg ? (
        <div className="flex items-center justify-between gap-3 text-sm text-[#0E6B4B]">
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{successMsg}</span>
          </span>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss migration notice"
            className="rounded-lg p-1 hover:bg-white/70 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-purple shadow-2xs">
              <CloudUpload className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">
                Local browser data detected
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Would you like to import your existing browser tasks, habits, and events into your Supabase account? Your local copy will not be deleted.
              </p>
              {error && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">{error}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setDismissed(true)}
              disabled={migrating}
            >
              Skip for now
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={() => void handleImport()}
              disabled={migrating}
            >
              {migrating ? 'Importing...' : 'Import to Account'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
