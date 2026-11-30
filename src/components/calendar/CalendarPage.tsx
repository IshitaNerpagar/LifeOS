import { useEffect, useState } from 'react'
import { CheckCircle2, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react'
import { useEvents } from '../../hooks/useEvents'
import { useHabits } from '../../hooks/useHabits'
import { useTasks } from '../../hooks/useTasks'
import type {
  CalendarEvent,
  CalendarEventInput,
  CalendarViewMode,
} from '../../types/event'
import type { Task, TaskInput } from '../../types/task'
import {
  addMonthsToDateKey,
  formatFullDateLabel,
  formatMonthYearLabel,
  getWeekDaysForDate,
} from '../../utils/calendarUtils'
import { cn } from '../../utils/cn'
import { addDaysToDateKey } from '../../utils/habitCalculations'
import { getTodayDateKey } from '../../utils/taskUtils'
import { TaskForm } from '../tasks'
import { Button, Modal } from '../ui'
import { DayScheduleView } from './DayScheduleView'
import { EventForm } from './EventForm'
import { MonthGrid } from './MonthGrid'
import { WeekScheduleView } from './WeekScheduleView'

const VIEW_MODES: Array<{ id: CalendarViewMode; label: string }> = [
  { id: 'month', label: 'Month' },
  { id: 'week', label: 'Week' },
  { id: 'day', label: 'Day' },
]

/**
 * Full Calendar & Deadline Management page integrated with TaskContext, HabitContext, and EventContext.
 */
export function CalendarPage() {
  const { tasks, toggleTask, updateTask } = useTasks()
  const { habits } = useHabits()
  const { events, addEvent, updateEvent, deleteEvent } = useEvents()

  const [viewMode, setViewMode] = useState<CalendarViewMode>('month')
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateKey())

  const [isEventFormOpen, setIsEventFormOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null)
  const [eventToDelete, setEventToDelete] = useState<CalendarEvent | null>(null)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!feedbackMessage) return
    const timer = window.setTimeout(() => setFeedbackMessage(null), 3500)
    return () => window.clearTimeout(timer)
  }, [feedbackMessage])

  const handleNavigate = (direction: -1 | 1) => {
    if (viewMode === 'month') {
      setSelectedDate((prev) => addMonthsToDateKey(prev, direction))
    } else if (viewMode === 'week') {
      setSelectedDate((prev) => addDaysToDateKey(prev, direction * 7))
    } else {
      setSelectedDate((prev) => addDaysToDateKey(prev, direction))
    }
  }

  const getHeaderRangeTitle = (): string => {
    if (viewMode === 'month') return formatMonthYearLabel(selectedDate)
    if (viewMode === 'day') return formatFullDateLabel(selectedDate)
    const week = getWeekDaysForDate(selectedDate)
    return `${week[0].monthShort} ${week[0].dayNumber} – ${week[6].monthShort} ${week[6].dayNumber}`
  }

  const handleOpenCreateEvent = (dateKey = selectedDate) => {
    setSelectedDate(dateKey)
    setEditingEvent(null)
    setIsEventFormOpen(true)
  }

  const handleOpenEditEvent = (event: CalendarEvent) => {
    setEditingEvent(event)
    setIsEventFormOpen(true)
  }

  const handleEventSubmit = async (input: CalendarEventInput) => {
    if (editingEvent) {
      await updateEvent(editingEvent.id, input)
      setFeedbackMessage(`Updated event "${input.title}".`)
    } else {
      const created = await addEvent(input)
      if (created) {
        setFeedbackMessage(`Created event "${input.title}".`)
      }
    }
    setIsEventFormOpen(false)
    setEditingEvent(null)
  }

  const handleConfirmDeleteEvent = async () => {
    if (!eventToDelete) return
    const deletedTitle = eventToDelete.title
    await deleteEvent(eventToDelete.id)
    setEventToDelete(null)
    setFeedbackMessage(`Deleted event "${deletedTitle}".`)
  }

  const handleTaskSubmit = async (input: TaskInput) => {
    if (!editingTask) return
    await updateTask(editingTask.id, input)
    setFeedbackMessage(`Updated task "${input.title}".`)
    setEditingTask(null)
  }

  return (
    <main className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-ink">
            Calendar &amp; Deadlines
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            View tasks, habits, and scheduled events across Month, Week, and Day views.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => handleOpenCreateEvent(selectedDate)}
        >
          Add Event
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

      {/* Navigation & View Switcher Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            aria-label="Previous period"
            onClick={() => handleNavigate(-1)}
            leftIcon={<ChevronLeft className="h-4 w-4" />}
          >
            Prev
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setSelectedDate(getTodayDateKey())}
          >
            Today
          </Button>
          <Button
            size="sm"
            variant="secondary"
            aria-label="Next period"
            onClick={() => handleNavigate(1)}
            rightIcon={<ChevronRight className="h-4 w-4" />}
          >
            Next
          </Button>
          <h3 className="ml-1 font-[family-name:var(--font-display)] text-base font-bold text-ink sm:text-lg">
            {getHeaderRangeTitle()}
          </h3>
        </div>

        <div
          className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-1"
          role="group"
          aria-label="Calendar view mode"
        >
          {VIEW_MODES.map((mode) => {
            const isActive = viewMode === mode.id
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setViewMode(mode.id)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                  isActive
                    ? 'bg-white text-purple shadow-2xs'
                    : 'text-[var(--text-secondary)] hover:text-ink',
                )}
              >
                {mode.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Active View */}
      {viewMode === 'month' ? (
        <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
          <div className="min-w-0 xl:col-span-7">
            <MonthGrid
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              tasks={tasks}
              events={events}
              habits={habits}
            />
          </div>
          <div className="min-w-0 xl:col-span-5">
            <DayScheduleView
              selectedDate={selectedDate}
              tasks={tasks}
              events={events}
              habits={habits}
              onToggleTask={toggleTask}
              onEditTask={setEditingTask}
              onAddEventForDate={handleOpenCreateEvent}
              onEditEvent={handleOpenEditEvent}
              onRequestDeleteEvent={setEventToDelete}
            />
          </div>
        </div>
      ) : viewMode === 'week' ? (
        <WeekScheduleView
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          tasks={tasks}
          events={events}
          onToggleTask={toggleTask}
          onEditEvent={handleOpenEditEvent}
        />
      ) : (
        <DayScheduleView
          selectedDate={selectedDate}
          tasks={tasks}
          events={events}
          habits={habits}
          onToggleTask={toggleTask}
          onEditTask={setEditingTask}
          onAddEventForDate={handleOpenCreateEvent}
          onEditEvent={handleOpenEditEvent}
          onRequestDeleteEvent={setEventToDelete}
        />
      )}

      {/* Event Create / Edit Modal */}
      {isEventFormOpen && (
        <EventForm
          key={editingEvent?.id ?? `new-event-${selectedDate}`}
          isOpen={isEventFormOpen}
          editingEvent={editingEvent}
          defaultDate={selectedDate}
          onClose={() => {
            setIsEventFormOpen(false)
            setEditingEvent(null)
          }}
          onSubmit={handleEventSubmit}
        />
      )}

      {/* Task Edit Modal (synced directly with TaskContext) */}
      {editingTask && (
        <TaskForm
          key={editingTask.id}
          isOpen={Boolean(editingTask)}
          editingTask={editingTask}
          onClose={() => setEditingTask(null)}
          onSubmit={handleTaskSubmit}
        />
      )}

      {/* Event Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(eventToDelete)}
        onClose={() => setEventToDelete(null)}
        title="Delete this event?"
        description="This removes the event from your calendar and browser storage."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-5">
          {eventToDelete && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/75 px-4 py-3 text-sm font-medium text-ink">
              {eventToDelete.title}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setEventToDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleConfirmDeleteEvent}
              className="bg-[#DC2626] hover:bg-[#B91C1C] active:bg-[#991B1B]"
            >
              Delete Event
            </Button>
          </div>
        </div>
      </Modal>
    </main>
  )
}
