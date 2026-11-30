import { useState, type FormEvent } from 'react'
import type { AccentTone } from '../../types/dashboard'
import type { Habit, HabitCategory, HabitInput } from '../../types/habit'
import { cn } from '../../utils/cn'
import { HABIT_CATEGORIES } from '../../utils/habitCalculations'
import { Button, Input, Modal } from '../ui'

const FREQUENCY_OPTIONS = [1, 2, 3, 4, 5, 6, 7]

const ACCENT_OPTIONS: Array<{ value: AccentTone; label: string; dotClass: string }> = [
  { value: 'lavender', label: 'Lavender', dotClass: 'bg-lavender' },
  { value: 'mint', label: 'Mint', dotClass: 'bg-mint' },
  { value: 'peach', label: 'Peach', dotClass: 'bg-peach' },
  { value: 'blue', label: 'Soft Blue', dotClass: 'bg-soft-blue' },
]

export interface HabitFormProps {
  isOpen: boolean
  editingHabit: Habit | null
  onClose: () => void
  onSubmit: (input: HabitInput) => void
}

/**
 * Modal form for creating and editing LifeOS habits.
 */
export function HabitForm({
  isOpen,
  editingHabit,
  onClose,
  onSubmit,
}: HabitFormProps) {
  const [name, setName] = useState(editingHabit?.name ?? '')
  const [description, setDescription] = useState(editingHabit?.description ?? '')
  const [category, setCategory] = useState<HabitCategory>(
    editingHabit?.category ?? 'Health',
  )
  const [targetDaysPerWeek, setTargetDaysPerWeek] = useState<number>(
    editingHabit?.targetDaysPerWeek ?? 7,
  )
  const [goalTarget, setGoalTarget] = useState(editingHabit?.goalTarget ?? '')
  const [accent, setAccent] = useState<AccentTone>(
    editingHabit?.accent ?? 'lavender',
  )
  const [nameError, setNameError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (name.trim().length < 2) {
      setNameError('Please enter a habit name (at least 2 characters).')
      return
    }

    onSubmit({
      name: name.trim(),
      description: description.trim(),
      category,
      targetDaysPerWeek,
      goalTarget: goalTarget.trim() || undefined,
      accent,
    })
  }

  const isEditing = Boolean(editingHabit)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Habit' : 'Create New Habit'}
      description={
        isEditing
          ? 'Update your habit details, category, or weekly target frequency.'
          : 'Define a realistic daily or weekly habit to track in LifeOS.'
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Habit Name"
          placeholder="e.g., Read for 30 minutes"
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            if (nameError) setNameError('')
          }}
          error={nameError}
          required
          autoFocus
        />

        <div>
          <label
            htmlFor="habit-description"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Description
          </label>
          <textarea
            id="habit-description"
            rows={2}
            placeholder="Why does this habit matter or when will you do it? (optional)"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="w-full rounded-xl border border-[var(--border-default)] bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-[var(--text-muted)] transition hover:border-lavender focus:border-purple focus:outline-none focus:ring-3 focus:ring-purple/15"
          />
        </div>

        {/* Category & Optional Goal */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="habit-category"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Category
            </label>
            <select
              id="habit-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as HabitCategory)}
              className="w-full rounded-xl border border-[var(--border-default)] bg-white px-3.5 py-2.5 text-sm font-medium text-ink transition hover:border-lavender focus:border-purple focus:outline-none focus:ring-3 focus:ring-purple/15 cursor-pointer"
            >
              {HABIT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Daily Goal (Optional)"
            placeholder="e.g., 30 min, 8 glasses"
            value={goalTarget}
            onChange={(event) => setGoalTarget(event.target.value)}
          />
        </div>

        {/* Target Frequency */}
        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink">
            Target Frequency ({targetDaysPerWeek}{' '}
            {targetDaysPerWeek === 1 ? 'day' : 'days'} / week)
          </span>
          <div
            className="grid grid-cols-7 gap-1.5"
            role="group"
            aria-label="Target days per week"
          >
            {FREQUENCY_OPTIONS.map((days) => {
              const isSelected = targetDaysPerWeek === days
              return (
                <button
                  key={days}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setTargetDaysPerWeek(days)}
                  className={cn(
                    'rounded-xl border py-2 text-xs font-semibold tabular-nums transition cursor-pointer',
                    isSelected
                      ? 'border-purple bg-[var(--color-purple-soft)] text-[#5B3FD9]'
                      : 'border-[var(--border-default)] bg-white text-[var(--text-secondary)] hover:border-lavender hover:text-ink',
                  )}
                >
                  {days}d
                </button>
              )
            })}
          </div>
        </div>

        {/* Color Accent */}
        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink">
            Progress Accent
          </span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {ACCENT_OPTIONS.map((option) => {
              const isSelected = accent === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setAccent(option.value)}
                  className={cn(
                    'flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition cursor-pointer',
                    isSelected
                      ? 'border-purple bg-[var(--color-purple-soft)] text-[#5B3FD9]'
                      : 'border-[var(--border-default)] bg-white text-[var(--text-secondary)] hover:border-lavender',
                  )}
                >
                  <span
                    className={cn('h-3 w-3 rounded-full shrink-0', option.dotClass)}
                    aria-hidden="true"
                  />
                  <span>{option.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-4">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {isEditing ? 'Save Changes' : 'Create Habit'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
