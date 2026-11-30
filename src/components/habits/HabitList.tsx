import { Flame, Plus } from 'lucide-react'
import type { Habit } from '../../types/habit'
import { Button, Card } from '../ui'
import { HabitCard } from './HabitCard'

export interface HabitListProps {
  habits: Habit[]
  onToggleToday: (habitId: string) => void
  onEditHabit: (habit: Habit) => void
  onRequestDelete: (habit: Habit) => void
  onCreateHabit: () => void
}

/**
 * Renders the grid of active HabitCard items or a welcoming empty state.
 */
export function HabitList({
  habits,
  onToggleToday,
  onEditHabit,
  onRequestDelete,
  onCreateHabit,
}: HabitListProps) {
  if (habits.length === 0) {
    return (
      <Card padding="lg">
        <div className="flex flex-col items-center py-8 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-peach-soft)] text-[#EA580C]">
            <Flame className="h-6 w-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-ink">
            No habits yet
          </h3>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-secondary)]">
            Start building consistent daily routines by adding your first habit.
          </p>
          <div className="mt-5">
            <Button
              variant="primary"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={onCreateHabit}
            >
              Add Habit
            </Button>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <section aria-label="Active habits" className="grid gap-4 md:grid-cols-2">
      {habits.map((habit) => (
        <HabitCard
          key={habit.id}
          habit={habit}
          onToggleToday={onToggleToday}
          onEdit={onEditHabit}
          onRequestDelete={onRequestDelete}
        />
      ))}
    </section>
  )
}
