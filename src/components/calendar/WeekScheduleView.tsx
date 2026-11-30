import { Check } from 'lucide-react'
import type { CalendarEvent } from '../../types/event'
import type { Task } from '../../types/task'
import { cn } from '../../utils/cn'
import {
  formatEventTimeRange,
  getWeekDaysForDate,
} from '../../utils/calendarUtils'
import { Badge, Card } from '../ui'

export interface WeekScheduleViewProps {
  selectedDate: string
  onSelectDate: (dateKey: string) => void
  tasks: Task[]
  events: CalendarEvent[]
  onToggleTask: (taskId: string) => void
  onEditEvent: (event: CalendarEvent) => void
}

/**
 * 7-day weekly calendar view displaying scheduled tasks and independent events per day.
 */
export function WeekScheduleView({
  selectedDate,
  onSelectDate,
  tasks,
  events,
  onToggleTask,
  onEditEvent,
}: WeekScheduleViewProps) {
  const weekDays = getWeekDaysForDate(selectedDate)

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-7">
      {weekDays.map((day) => {
        const dayTasks = tasks.filter((task) => task.dueDate === day.dateKey)
        const dayEvents = events.filter((event) => event.date === day.dateKey)
        const isSelected = day.dateKey === selectedDate

        return (
          <Card
            key={day.dateKey}
            padding="sm"
            accent={day.isToday ? 'lavender' : 'default'}
            className={cn(
              'flex flex-col',
              isSelected && 'ring-2 ring-purple/45',
            )}
          >
            <button
              type="button"
              onClick={() => onSelectDate(day.dateKey)}
              className="mb-3 flex w-full items-center justify-between border-b border-[var(--border-subtle)] pb-2 text-left cursor-pointer"
            >
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {day.dayShort}
                </span>
                <span className="text-sm font-bold text-ink">
                  {day.monthShort} {day.dayNumber}
                </span>
              </div>
              {day.isToday && (
                <Badge variant="purple" size="sm">
                  Today
                </Badge>
              )}
            </button>

            <div className="flex-1 space-y-2">
              {dayEvents.map((event) => (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => onEditEvent(event)}
                  className="w-full rounded-xl border border-soft-blue/50 bg-[var(--color-blue-soft)]/70 p-2 text-left transition hover:border-purple cursor-pointer"
                >
                  <p className="truncate text-xs font-semibold text-ink">
                    {event.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)] tabular-nums">
                    {formatEventTimeRange(event.startTime, event.endTime)}
                  </p>
                </button>
              ))}

              {dayTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-2 rounded-xl border border-[var(--border-subtle)] bg-white p-2"
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.completed}
                    aria-label={`Mark "${task.title}" as ${task.completed ? 'pending' : 'completed'}`}
                    onClick={() => onToggleTask(task.id)}
                    className={cn(
                      'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition cursor-pointer',
                      task.completed
                        ? 'border-[#10B981] bg-mint text-[#065F46]'
                        : 'border-[var(--border-default)] bg-white hover:border-purple',
                    )}
                  >
                    {task.completed && (
                      <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                    )}
                  </button>
                  <span
                    className={cn(
                      'min-w-0 text-xs font-medium leading-snug',
                      task.completed
                        ? 'text-[var(--text-muted)] line-through'
                        : 'text-ink',
                    )}
                  >
                    {task.title}
                  </span>
                </div>
              ))}

              {dayEvents.length === 0 && dayTasks.length === 0 && (
                <p className="py-3 text-center text-[11px] text-[var(--text-muted)]">
                  No items
                </p>
              )}
            </div>
          </Card>
        )
      })}
    </div>
  )
}
