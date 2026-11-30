import type { CalendarEvent } from '../../types/event'
import type { Habit } from '../../types/habit'
import type { Task } from '../../types/task'
import { cn } from '../../utils/cn'
import { getMonthGridDays } from '../../utils/calendarUtils'
import { Card } from '../ui'

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export interface MonthGridProps {
  selectedDate: string
  onSelectDate: (dateKey: string) => void
  tasks: Task[]
  events: CalendarEvent[]
  habits: Habit[]
}

/**
 * Interactive monthly calendar grid showing tasks, independent events, and habit indicators.
 */
export function MonthGrid({
  selectedDate,
  onSelectDate,
  tasks,
  events,
  habits,
}: MonthGridProps) {
  const cells = getMonthGridDays(selectedDate)

  return (
    <Card padding="md">
      {/* Legend */}
      <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-peach" aria-hidden="true" />
          Tasks
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-soft-blue" aria-hidden="true" />
          Events
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-mint" aria-hidden="true" />
          Habits Done
        </span>
      </div>

      {/* Weekday Header */}
      <div className="mb-2 grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAY_HEADERS.map((day) => (
          <span
            key={day}
            className="py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
          >
            {day}
          </span>
        ))}
      </div>

      {/* Day Cells */}
      <div className="grid grid-cols-7 gap-1.5" role="grid" aria-label="Monthly calendar">
        {cells.map((cell) => {
          const dayTasks = tasks.filter((task) => task.dueDate === cell.dateKey)
          const dayEvents = events.filter((event) => event.date === cell.dateKey)
          const dayHabitsDone = habits.filter((habit) =>
            habit.completedDates.includes(cell.dateKey),
          ).length
          const isSelected = cell.dateKey === selectedDate

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() => onSelectDate(cell.dateKey)}
              aria-label={`${cell.dateKey}: ${dayTasks.length} tasks, ${dayEvents.length} events`}
              aria-pressed={isSelected}
              className={cn(
                'flex min-h-16 flex-col items-start justify-between rounded-xl border p-1.5 text-left transition sm:min-h-20 sm:p-2 cursor-pointer',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple/40',
                isSelected
                  ? 'border-purple bg-[var(--color-purple-soft)]/70 shadow-2xs'
                  : cell.isToday
                    ? 'border-lavender bg-[var(--color-lavender-soft)]/50'
                    : cell.isCurrentMonth
                      ? 'border-[var(--border-subtle)] bg-white hover:border-lavender/70 hover:bg-[var(--bg-surface-subtle)]/50'
                      : 'border-transparent bg-[var(--bg-surface-subtle)]/40 text-[var(--text-muted)] hover:border-[var(--border-subtle)]',
              )}
            >
              <span
                className={cn(
                  'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
                  cell.isToday
                    ? 'bg-purple text-white'
                    : cell.isCurrentMonth
                      ? 'text-ink'
                      : 'text-[var(--text-muted)]',
                )}
              >
                {cell.dayNumber}
              </span>

              <div className="mt-1 flex w-full flex-wrap items-center gap-1">
                {dayTasks.length > 0 && (
                  <span
                    className="inline-flex items-center gap-0.5 rounded-full bg-[var(--color-peach-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[#9C441A] tabular-nums"
                    title={`${dayTasks.length} task(s)`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F97316]" aria-hidden="true" />
                    <span className="hidden sm:inline">{dayTasks.length}</span>
                  </span>
                )}
                {dayEvents.length > 0 && (
                  <span
                    className="inline-flex items-center gap-0.5 rounded-full bg-[var(--color-blue-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[#1D569E] tabular-nums"
                    title={`${dayEvents.length} event(s)`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" aria-hidden="true" />
                    <span className="hidden sm:inline">{dayEvents.length}</span>
                  </span>
                )}
                {dayHabitsDone > 0 && (
                  <span
                    className="inline-flex items-center gap-0.5 rounded-full bg-[var(--color-mint-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[#0E6B4B] tabular-nums"
                    title={`${dayHabitsDone} habit(s) completed`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
                    <span className="hidden sm:inline">{dayHabitsDone}</span>
                  </span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </Card>
  )
}
