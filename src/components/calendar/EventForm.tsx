import { useState, type FormEvent } from 'react'
import type { AccentTone } from '../../types/dashboard'
import type {
  CalendarEvent,
  CalendarEventInput,
  EventCategory,
} from '../../types/event'
import { cn } from '../../utils/cn'
import { EVENT_CATEGORIES } from '../../utils/calendarUtils'
import { getTodayDateKey } from '../../utils/taskUtils'
import { Button, Input, Modal } from '../ui'

const ACCENT_OPTIONS: Array<{ value: AccentTone; label: string; dotClass: string }> = [
  { value: 'lavender', label: 'Lavender', dotClass: 'bg-lavender' },
  { value: 'mint', label: 'Mint', dotClass: 'bg-mint' },
  { value: 'peach', label: 'Peach', dotClass: 'bg-peach' },
  { value: 'blue', label: 'Soft Blue', dotClass: 'bg-soft-blue' },
]

export interface EventFormProps {
  isOpen: boolean
  editingEvent: CalendarEvent | null
  defaultDate?: string
  onClose: () => void
  onSubmit: (input: CalendarEventInput) => void
}

/**
 * Modal form for creating and editing independent LifeOS calendar events.
 */
export function EventForm({
  isOpen,
  editingEvent,
  defaultDate,
  onClose,
  onSubmit,
}: EventFormProps) {
  const [title, setTitle] = useState(editingEvent?.title ?? '')
  const [description, setDescription] = useState(editingEvent?.description ?? '')
  const [date, setDate] = useState(
    editingEvent?.date ?? defaultDate ?? getTodayDateKey(),
  )
  const [startTime, setStartTime] = useState(editingEvent?.startTime ?? '')
  const [endTime, setEndTime] = useState(editingEvent?.endTime ?? '')
  const [category, setCategory] = useState<EventCategory>(
    editingEvent?.category ?? 'Work',
  )
  const [location, setLocation] = useState(editingEvent?.location ?? '')
  const [accent, setAccent] = useState<AccentTone>(
    editingEvent?.accent ?? 'blue',
  )
  const [errors, setErrors] = useState<{
    title?: string
    date?: string
    endTime?: string
  }>({})

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: { title?: string; date?: string; endTime?: string } = {}

    if (title.trim().length < 2) {
      nextErrors.title = 'Please enter an event title (at least 2 characters).'
    }
    if (!date) {
      nextErrors.date = 'Please select an event date.'
    }
    if (startTime && endTime && endTime < startTime) {
      nextErrors.endTime = 'End time must be after start time.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      date,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      category,
      location: location.trim() || undefined,
      accent,
    })
  }

  const isEditing = Boolean(editingEvent)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Calendar Event' : 'Create Calendar Event'}
      description={
        isEditing
          ? 'Update event date, time, category, or location.'
          : 'Schedule a meeting, deadline, or personal event.'
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Event Title"
          placeholder="e.g., Study Review Session"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value)
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }))
          }}
          error={errors.title}
          required
          autoFocus
        />

        <div>
          <label
            htmlFor="event-description"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Description
          </label>
          <textarea
            id="event-description"
            rows={2}
            placeholder="Agenda, notes, or meeting link (optional)..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="w-full rounded-xl border border-[var(--border-default)] bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-[var(--text-muted)] transition hover:border-lavender focus:border-purple focus:outline-none focus:ring-3 focus:ring-purple/15"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(event) => {
              setDate(event.target.value)
              if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }))
            }}
            error={errors.date}
            required
          />

          <div>
            <label
              htmlFor="event-category"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Category
            </label>
            <select
              id="event-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as EventCategory)}
              className="w-full rounded-xl border border-[var(--border-default)] bg-white px-3.5 py-2.5 text-sm font-medium text-ink transition hover:border-lavender focus:border-purple focus:outline-none focus:ring-3 focus:ring-purple/15 cursor-pointer"
            >
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Start Time (Optional)"
            type="time"
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
          />
          <Input
            label="End Time (Optional)"
            type="time"
            value={endTime}
            onChange={(event) => {
              setEndTime(event.target.value)
              if (errors.endTime) {
                setErrors((prev) => ({ ...prev, endTime: undefined }))
              }
            }}
            error={errors.endTime}
          />
        </div>

        <Input
          label="Location (Optional)"
          placeholder="e.g., Library Room B or Zoom"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
        />

        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink">
            Color Accent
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
            {isEditing ? 'Save Changes' : 'Create Event'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
