import { useState } from 'react'
import {
  CheckCircle2,
  Cloud,
  CloudUpload,
  Database,
  Eraser,
  HardDrive,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useEvents } from '../../hooks/useEvents'
import { useHabits } from '../../hooks/useHabits'
import { useTasks } from '../../hooks/useTasks'
import { getSupabaseConfigHelp } from '../../lib/supabase'
import { INITIAL_EVENTS, INITIAL_HABITS, INITIAL_TASKS } from '../../data/dashboardData'
import { migrateLocalDataToCloud } from '../../services/cloudDataService'
import type { CalendarEvent } from '../../types/event'
import type { Habit } from '../../types/habit'
import type { Task } from '../../types/task'
import {
  getLifeOSStorageSummary,
  readStorageJson,
  STORAGE_KEYS,
  writeStorageJson,
} from '../../utils/storage'
import {
  getMigrationDoneKey,
  hasPendingLocalMigration,
} from '../../utils/migration'
import { Badge, Button, Card, Input, Modal } from '../ui'

export interface SettingsPageProps {
  onOpenAuthSetup?: () => void
}

/**
 * Settings page covering Account & Sync Status, Preferences, Local Migration, and Data Management.
 */
export function SettingsPage({ onOpenAuthSetup }: SettingsPageProps) {
  const {
    isConfigured,
    user,
    profile,
    signOut,
    updateProfilePreferences,
  } = useAuth()
  const {
    tasks,
    syncMode,
    refreshTasks,
    clearDemoTasks,
    clearAllTasks,
    restoreDemoTasks,
  } = useTasks()
  const {
    habits,
    refreshHabits,
    clearDemoHabits,
    clearAllHabits,
    restoreDemoHabits,
  } = useHabits()
  const {
    events,
    refreshEvents,
    clearDemoEvents,
    clearAllEvents,
    restoreDemoEvents,
  } = useEvents()

  const [fullName, setFullName] = useState(profile?.fullName ?? '')
  const [dailyMinutes, setDailyMinutes] = useState(
    String(profile?.dailyAvailableMinutes ?? 240),
  )
  const [savingPrefs, setSavingPrefs] = useState(false)
  const [migrating, setMigrating] = useState(false)
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const summary = getLifeOSStorageSummary()
  const isWorkspaceEmpty =
    tasks.length === 0 && habits.length === 0 && events.length === 0
  const pendingMigration =
    Boolean(isConfigured && user) &&
    hasPendingLocalMigration(user?.id ?? '')

  const handleSavePreferences = async () => {
    setSavingPrefs(true)
    setFeedback(null)
    setErrorMsg(null)
    const parsedMinutes = Math.min(960, Math.max(30, Number(dailyMinutes) || 240))
    const result = await updateProfilePreferences({
      fullName,
      dailyAvailableMinutes: parsedMinutes,
    })
    setSavingPrefs(false)
    if (result.error) {
      setErrorMsg(result.error)
    } else if (result.message) {
      setFeedback(result.message)
    }
  }

  const handleManualMigration = async () => {
    if (!user) return
    setMigrating(true)
    setFeedback(null)
    setErrorMsg(null)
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

      const res = await migrateLocalDataToCloud(user.id, {
        tasks: localTasks,
        habits: localHabits,
        events: localEvents,
      })

      writeStorageJson(getMigrationDoneKey(user.id), true)
      await Promise.all([refreshTasks(), refreshHabits(), refreshEvents()])
      setFeedback(
        `Migrated ${res.importedTasks} tasks, ${res.importedHabits} habits, and ${res.importedEvents} events to Supabase.`,
      )
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to migrate local data.',
      )
    } finally {
      setMigrating(false)
    }
  }

  const handleClearDemoData = () => {
    clearDemoTasks()
    clearDemoHabits()
    clearDemoEvents()
    setFeedback(
      'Demo sample items were removed. Any items you created were preserved.',
    )
  }

  const handleRestoreDemoData = () => {
    restoreDemoTasks()
    restoreDemoHabits()
    restoreDemoEvents()
    setFeedback('Starter demo tasks, habits, and events were restored.')
  }

  const handleConfirmClearAll = () => {
    clearAllTasks()
    clearAllHabits()
    clearAllEvents()
    writeStorageJson(STORAGE_KEYS.CLEARED, true)
    setIsClearAllModalOpen(false)
    setFeedback(
      'All LifeOS data saved in this browser has been permanently cleared.',
    )
  }

  return (
    <main className="space-y-6">
      <div>
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-ink">
          Settings &amp; Account
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Manage your account, cloud sync status, local data migration, and browser storage.
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-mint/70 bg-[var(--color-mint-soft)] px-4 py-3 text-sm font-medium text-[#0E6B4B]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#991B1B]"
        >
          {errorMsg}
        </div>
      )}

      {/* Account & Authentication Card */}
      <Card
        accent="lavender"
        title="Account & Cloud Sync"
        description={
          user
            ? `Signed in as ${user.email ?? 'Authenticated user'}`
            : isConfigured
              ? 'Sign in to sync your data across devices.'
              : 'Running in Local Mode — Supabase credentials are not configured yet.'
        }
        headerAction={
          <Badge variant={user ? 'mint' : isConfigured ? 'lavender' : 'peach'} dot>
            {user
              ? 'Cloud Synced'
              : isConfigured
                ? 'Signed Out'
                : 'Local Mode'}
          </Badge>
        }
      >
        {user ? (
          <div className="space-y-4">
            <div className="grid gap-4 rounded-xl border border-[var(--border-subtle)] bg-white p-4 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-purple-soft)] text-purple">
                  <User className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-[var(--text-muted)]">Signed-in Email</p>
                  <p className="truncate text-sm font-semibold text-ink">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-mint-soft)] text-[#0E6B4B]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Sync &amp; Migration</p>
                  <p className="text-sm font-semibold text-ink">
                    {syncMode === 'cloud' ? 'Supabase Active' : 'Local Storage'} ·{' '}
                    {pendingMigration ? 'Local data pending' : 'Up to date'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 rounded-xl border border-[var(--border-subtle)] bg-white p-4 sm:grid-cols-2">
              <Input
                label="Display Name"
                placeholder="Your name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
              />
              <Input
                label="Default Daily Planner Minutes"
                type="number"
                min={30}
                max={960}
                value={dailyMinutes}
                onChange={(event) => setDailyMinutes(event.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  disabled={savingPrefs}
                  onClick={() => void handleSavePreferences()}
                >
                  {savingPrefs ? 'Saving...' : 'Save Preferences'}
                </Button>

                {pendingMigration && (
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<CloudUpload className="h-4 w-4" />}
                    disabled={migrating}
                    onClick={() => void handleManualMigration()}
                  >
                    {migrating ? 'Migrating...' : 'Import Local Data'}
                  </Button>
                )}
              </div>

              <Button
                size="sm"
                variant="ghost"
                leftIcon={<LogOut className="h-4 w-4" />}
                onClick={() => void signOut()}
              >
                Sign Out
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-blue-soft)] text-[#2563EB]">
                <Cloud className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="text-xs leading-relaxed text-[var(--text-secondary)]">
                <p className="text-sm font-semibold text-ink">
                  Supabase Authentication Not Active
                </p>
                <p className="mt-0.5">{getSupabaseConfigHelp()}</p>
              </div>
            </div>

            {onOpenAuthSetup && (
              <Button size="sm" variant="secondary" onClick={onOpenAuthSetup}>
                View Setup Guide
              </Button>
            )}
          </div>
        )}
      </Card>

      {/* Browser Storage Status */}
      <Card
        title="Local Storage Status"
        description="Browser localStorage keeps your data safe locally and acts as a fallback before cloud migration."
        headerAction={
          <Badge variant={summary.available ? 'mint' : 'peach'} dot>
            {summary.available ? 'localStorage Active' : 'Storage Unavailable'}
          </Badge>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40 p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-purple shadow-2xs">
              <HardDrive className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="text-sm text-[var(--text-secondary)]">
              <p className="font-semibold text-ink">
                {syncMode === 'cloud'
                  ? 'Synced with Supabase Cloud'
                  : 'Saved locally in this browser'}
              </p>
              <p className="mt-1 leading-relaxed">
                {syncMode === 'cloud'
                  ? 'Your tasks, habits, and events are saved in your Supabase account. Local storage backup is preserved.'
                  : 'Changes persist across page refreshes and browser restarts on this device.'}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-3.5">
              <p className="text-xs text-[var(--text-muted)]">Tasks</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-ink">
                {tasks.length}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-3.5">
              <p className="text-xs text-[var(--text-muted)]">Habits</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-ink">
                {habits.length}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-3.5">
              <p className="text-xs text-[var(--text-muted)]">Calendar Events</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-ink">
                {events.length}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-3.5">
              <p className="text-xs text-[var(--text-muted)]">Local Footprint</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-ink">
                {(summary.approxBytes / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Local Data Management Controls */}
      {syncMode === 'local' && (
        <Card
          title="Local Data Management"
          description="Choose between removing only starter demo items or deleting all saved local LifeOS data."
          headerAction={
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-blue-soft)] text-[#2563EB]">
              <Database className="h-4 w-4" aria-hidden="true" />
            </span>
          }
        >
          <div className="space-y-4">
            <div className="flex flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/45 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-ink">
                  Clear Demo / Sample Data
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Removes only the built-in starter sample tasks, habits, and events while keeping items you created.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Eraser className="h-4 w-4" />}
                onClick={handleClearDemoData}
                disabled={isWorkspaceEmpty}
              >
                Clear Demo Data
              </Button>
            </div>

            {isWorkspaceEmpty && (
              <div className="flex flex-col gap-3 rounded-xl border border-lavender/50 bg-[var(--color-lavender-soft)]/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Restore Starter Sample Data
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    Repopulate LifeOS with sample tasks, habits, and calendar events to explore features.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                  onClick={handleRestoreDemoData}
                >
                  Restore Sample Data
                </Button>
              </div>
            )}

            <div className="flex flex-col gap-3 rounded-xl border border-[#FCA5A5]/70 bg-[#FEF2F2]/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-[#991B1B]">
                  Clear All LifeOS Data
                </p>
                <p className="mt-0.5 text-xs text-[#7F1D1D]/85">
                  Permanently deletes every task, habit, completion streak, and calendar event saved in this browser.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => setIsClearAllModalOpen(true)}
                className="bg-[#DC2626] hover:bg-[#B91C1C] active:bg-[#991B1B]"
              >
                Clear All Data
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Explicit Confirmation Modal */}
      <Modal
        isOpen={isClearAllModalOpen}
        onClose={() => setIsClearAllModalOpen(false)}
        title="Delete all saved LifeOS data?"
        description="This action cannot be undone. All tasks, habits, streak history, and calendar events saved in this browser will be erased."
        maxWidthClass="max-w-md"
      >
        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
          <Button
            variant="secondary"
            onClick={() => setIsClearAllModalOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleConfirmClearAll}
            className="bg-[#DC2626] hover:bg-[#B91C1C] active:bg-[#991B1B]"
          >
            Yes, Delete Everything
          </Button>
        </div>
      </Modal>
    </main>
  )
}
