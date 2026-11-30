import {
  CalendarPlus,
  Check,
  Clock,
  Flame,
  MapPin,
  Pencil,
  Trash2,
} from 'lucide-react'
import type { CalendarEvent } from '../../types/event'
import type { Habit } from '../../types/habit'
import type { Task } from '../../types/task'
import { cn } from '../../utils/cn'
import {
  EVENT_CATEGORY_BADGE_MAP,
  formatEventTimeRange,
  formatFullDateLabel,
} from '../../utils/calendarUtils'
import {
  formatTime24To12,
  isTaskOverdue,
  PRIORITY_BADGE_MAP,
} from '../../utils/taskUtils'
import { Badge, Button, Card } from '../ui'

export interface DayScheduleViewProps {
  selectedDate: string
  tasks: Task[]
  events: CalendarEvent[]
  habits: Habit[]
  onToggleTask: (taskId: string) => void
  onEditTask: (task: Task) => void
  onAddEventForDate: (dateKey: string) => void
  onEditEvent: (event: CalendarEvent) => void
  onRequestDeleteEvent: (event: CalendarEvent) => void
}

/**
 * Detailed daily agenda displaying scheduled events, due tasks, and completed habits for selectedDate.
 */
export function DayScheduleView({
  selectedDate,
  tasks,
  events,
  habits,
  onToggleTask,
  onEditTask,
  onAddEventForDate,
  onEditEvent,
  onRequestDeleteEvent,
}: DayScheduleViewProps) {
  const dayTasks = tasks.filter((task) => task.dueDate === selectedDate)
  const dayEvents = [...events]
    .filter((event) => event.date === selectedDate)
    .sort((a, b) => (a.startTime ?? '23:59').localeCompare(b.startTime ?? '23:59'))
  const completedHabits = habits.filter((habit) =>
    habit.completedDates.includes(selectedDate),
  )

  const hasAnyItems =
    dayTasks.length > 0 || dayEvents.length > 0 || completedHabits.length > 0

  return (
    <Card
      title={formatFullDateLabel(selectedDate)}
      description={`${dayEvents.length} events · ${dayTasks.length} tasks due`}
      headerAction={
        <Button
          size="sm"
          variant="secondary"
          leftIcon={<CalendarPlus className="h-3.5 w-3.5" />}
          onClick={() => onAddEventForDate(selectedDate)}
        >
          Add event
        </Button>
      }
    >
      {!hasAnyItems ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface-subtle)]/40 px-4 py-8 text-center">
          <p className="text-sm font-semibold text-ink">Nothing scheduled for this day</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Add a calendar event or assign a task due date to see it here.
          </p>
          <div className="mt-4">
            <Button
              size="sm"
              variant="primary"
              leftIcon={<CalendarPlus className="h-3.5 w-3.5" />}
              onClick={() => onAddEventForDate(selectedDate)}
            >
              Schedule Event
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Independent Calendar Events */}
          {dayEvents.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Events ({dayEvents.length})
              </h3>
              <ul className="space-y-2.5">
                {dayEvents.map((event) => (
                  <li
                    key={event.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--color-blue-soft)]/35 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-ink">
                            {event.title}
                          </span>
                          <Badge
                            variant={EVENT_CATEGORY_BADGE_MAP[event.category]}
                            size="sm"
                          >
                            {event.category}
                          </Badge>
                        </div>

                        {event.description && (
                          <p className="mt-1 text-xs text-[var(--text-secondary)]">
                            {event.description}
                          </p>
                        )}

                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {formatEventTimeRange(event.startTime, event.endTime)}
                          </span>
                          {event.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                              {event.location}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onEditEvent(event)}
                          aria-label={`Edit "${event.title}"`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-white hover:text-[#5B3FD9] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestDeleteEvent(event)}
                          aria-label={`Delete "${event.title}"`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tasks Due on Selected Date */}
          {dayTasks.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Tasks Due ({dayTasks.length})
              </h3>
              <ul className="space-y-2">
                {dayTasks.map((task) => {
                  const priorityInfo = PRIORITY_BADGE_MAP[task.priority]
                  const overdue = isTaskOverdue(task)

                  return (
                    <li
                      key={task.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-white p-3"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={task.completed}
                          aria-label={`Mark "${task.title}" as ${task.completed ? 'pending' : 'completed'}`}
                          onClick={() => onToggleTask(task.id)}
                          className={cn(
                            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition cursor-pointer',
                            task.completed
                              ? 'border-[#10B981] bg-mint text-[#065F46]'
                              : 'border-[var(--border-default)] bg-white hover:border-purple',
                          )}
                        >
                          {task.completed && (
                            <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                          )}
                        </button>

                        <div className="min-w-0">
                          <p
                            className={cn(
                              'text-sm font-medium',
                              task.completed
                                ? 'text-[var(--text-muted)] line-through'
                                : 'text-ink',
                            )}
                          >
                            {task.title}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <Badge variant={priorityInfo.variant} size="sm">
                              {priorityInfo.label}
                            </Badge>
                            {overdue && (
                              <Badge variant="peach" size="sm">
                                Overdue
                              </Badge>
                            )}
                            {task.dueTime && (
                              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                                {formatTime24To12(task.dueTime)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        aria-label={`Edit task "${task.title}"`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--color-lavender-soft)] hover:text-[#5B3FD9] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          {/* Habit Check-ins Recorded on Selected Date */}
          {completedHabits.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Habits Completed ({completedHabits.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {completedHabits.map((habit) => (
                  <Badge key={habit.id} variant="mint" size="md">
                    <Flame className="h-3 w-3" aria-hidden="true" />
                    {habit.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
