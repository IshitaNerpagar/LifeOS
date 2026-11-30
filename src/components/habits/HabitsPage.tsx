import { useEffect, useState } from 'react'
import { CheckCircle2, Plus, X } from 'lucide-react'
import { useHabits } from '../../hooks/useHabits'
import type { Habit, HabitInput } from '../../types/habit'
import { isHabitCompletedOnDate } from '../../utils/habitCalculations'
import { getTodayDateKey } from '../../utils/taskUtils'
import { Button, Modal } from '../ui'
import { HabitForm } from './HabitForm'
import { HabitList } from './HabitList'
import { HabitStatistics } from './HabitStatistics'
import { WeeklyHabitView } from './WeeklyHabitView'

/**
 * Full Habit Tracker page with statistics, weekly matrix, CRUD modals, and live streaks.
 */
export function HabitsPage() {
  const {
    habits,
    stats,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleHabitDate,
  } = useHabits()

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null)
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null)
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!feedbackMessage) return
    const timer = window.setTimeout(() => setFeedbackMessage(null), 3500)
    return () => window.clearTimeout(timer)
  }, [feedbackMessage])

  const handleOpenCreate = () => {
    setEditingHabit(null)
    setIsFormOpen(true)
  }

  const handleOpenEdit = (habit: Habit) => {
    setEditingHabit(habit)
    setIsFormOpen(true)
  }

  const handleFormSubmit = async (input: HabitInput) => {
    if (editingHabit) {
      await updateHabit(editingHabit.id, input)
      setFeedbackMessage(`Updated "${input.name}".`)
    } else {
      const created = await addHabit(input)
      if (created) {
        setFeedbackMessage(`Created habit "${input.name}".`)
      }
    }
    setIsFormOpen(false)
    setEditingHabit(null)
  }

  const handleToggleToday = async (habitId: string) => {
    const todayKey = getTodayDateKey()
    const target = habits.find((habit) => habit.id === habitId)
    await toggleHabitDate(habitId, todayKey)
    if (target) {
      const wasDone = isHabitCompletedOnDate(target, todayKey)
      setFeedbackMessage(
        wasDone
          ? `Undid today's check-in for "${target.name}".`
          : `Checked in "${target.name}" for today!`,
      )
    }
  }

  const handleConfirmDelete = async () => {
    if (!habitToDelete) return
    const deletedName = habitToDelete.name
    await deleteHabit(habitToDelete.id)
    setHabitToDelete(null)
    setFeedbackMessage(`Deleted "${deletedName}".`)
  }

  return (
    <main className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-ink">
            Habit Tracker
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Track daily check-ins, build streaks, and monitor weekly consistency.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={handleOpenCreate}
        >
          Add Habit
        </Button>
      </div>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-mint/70 bg-[var(--color-mint-soft)] px-4 py-3 text-sm font-medium text-[#0E6B4B] shadow-2xs"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{feedbackMessage}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 text-[#0E6B4B]/80 hover:bg-white/60 hover:text-[#0E6B4B] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Summary Statistics */}
      <HabitStatistics stats={stats} />

      {/* 7-Day Weekly Overview */}
      <WeeklyHabitView habits={habits} onToggleHabitDate={toggleHabitDate} />

      {/* Active Habits Grid */}
      <div className="space-y-3">
        <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">
          Your Habits ({habits.length})
        </h3>
        <HabitList
          habits={habits}
          onToggleToday={handleToggleToday}
          onEditHabit={handleOpenEdit}
          onRequestDelete={setHabitToDelete}
          onCreateHabit={handleOpenCreate}
        />
      </div>

      {/* Create / Edit Habit Modal */}
      {isFormOpen && (
        <HabitForm
          key={editingHabit?.id ?? 'new-habit'}
          isOpen={isFormOpen}
          editingHabit={editingHabit}
          onClose={() => {
            setIsFormOpen(false)
            setEditingHabit(null)
          }}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(habitToDelete)}
        onClose={() => setHabitToDelete(null)}
        title="Delete this habit?"
        description="This removes the habit and its completion history from your tracker and dashboard."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-5">
          {habitToDelete && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/75 px-4 py-3 text-sm font-medium text-ink">
              {habitToDelete.name}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setHabitToDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleConfirmDelete}
              className="bg-[#DC2626] hover:bg-[#B91C1C] active:bg-[#991B1B]"
            >
              Delete Habit
            </Button>
          </div>
        </div>
      </Modal>
    </main>
  )
}
