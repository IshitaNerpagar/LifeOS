import { useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Lock } from 'lucide-react'
import type { Habit } from '../../types/habit'
import { cn } from '../../utils/cn'
import {
  calculateDailyCompletionPercentage,
  calculateWeeklyConsistency,
  formatWeekRangeLabel,
  getWeekDays,
  isHabitCompletedOnDate,
} from '../../utils/habitCalculations'
import { Badge, Button, Card, ProgressBar } from '../ui'

export interface WeeklyHabitViewProps {
  habits: Habit[]
  onToggleHabitDate: (habitId: string, dateKey: string) => void
}

/**
 * Interactive 7-day weekly habit overview with previous-week navigation and daily completion rates.
 */
export function WeeklyHabitView({
  habits,
  onToggleHabitDate,
}: WeeklyHabitViewProps) {
  const [weekOffset, setWeekOffset] = useState(0)

  const weekDays = getWeekDays(weekOffset)
  const weekRangeLabel = formatWeekRangeLabel(weekDays)
  const consistency = calculateWeeklyConsistency(habits, weekDays)

  return (
    <Card
      title="Weekly Habit Overview"
      description={`${weekRangeLabel} — click any day up to today to log or undo a check-in.`}
      headerAction={
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="purple" size="sm">
            {consistency.percentage}% weekly consistency
          </Badge>
          <div className="flex items-center gap-1">
            <Button
              variant="secondary"
              size="sm"
              aria-label="Previous week"
              onClick={() => setWeekOffset((prev) => prev - 1)}
              leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
            >
              Prev
            </Button>
            {weekOffset < 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setWeekOffset(0)}
              >
                This week
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              aria-label="Next week"
              disabled={weekOffset >= 0}
              onClick={() => setWeekOffset((prev) => Math.min(0, prev + 1))}
              rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
            >
              Next
            </Button>
          </div>
        </div>
      }
    >
      {/* Overall Weekly Consistency Bar */}
      <div className="mb-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/65 p-3.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-ink">
            Overall Weekly Consistency
          </span>
          <span className="font-medium text-[var(--text-secondary)] tabular-nums">
            {consistency.completedCheckIns} of {consistency.targetCheckIns} target check-ins
          </span>
        </div>
        <ProgressBar
          value={consistency.percentage}
          color="purple"
          size="md"
          showValue={false}
          ariaLabel="Overall weekly habit consistency"
        />
      </div>

      {habits.length === 0 ? (
        <p className="py-4 text-center text-sm text-[var(--text-muted)]">
          Add a habit below to start tracking your 7-day consistency grid.
        </p>
      ) : (
        <div className="space-y-3">
          {/* Desktop Column Headers */}
          <div className="hidden md:grid md:grid-cols-[minmax(180px,1fr)_repeat(7,minmax(44px,56px))] md:items-center md:gap-2 md:px-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Habit
            </span>
            {weekDays.map((day) => (
              <div key={day.dateKey} className="text-center">
                <span
                  className={cn(
                    'block text-[11px] font-semibold uppercase',
                    day.isToday ? 'text-purple' : 'text-[var(--text-muted)]',
                  )}
                >
                  {day.dayShort}
                </span>
                <span
                  className={cn(
                    'mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
                    day.isToday
                      ? 'bg-purple text-white'
                      : 'text-[var(--text-secondary)]',
                  )}
                >
                  {day.dayNumber}
                </span>
              </div>
            ))}
          </div>

          {/* Habit Rows */}
          <ul className="space-y-2.5" aria-label="Weekly habit completion grid">
            {habits.map((habit) => (
              <li
                key={habit.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-white p-3 md:grid md:grid-cols-[minmax(180px,1fr)_repeat(7,minmax(44px,56px))] md:items-center md:gap-2"
              >
                <div className="mb-3 min-w-0 md:mb-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {habit.name}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Target: {habit.targetDaysPerWeek}d/week
                  </p>
                </div>

                <div className="grid grid-cols-7 gap-1.5 md:contents">
                  {weekDays.map((day) => {
                    const completed = isHabitCompletedOnDate(habit, day.dateKey)

                    return (
                      <div key={day.dateKey} className="flex flex-col items-center gap-1">
                        <span
                          className={cn(
                            'text-[10px] font-medium md:hidden',
                            day.isToday ? 'text-purple font-bold' : 'text-[var(--text-muted)]',
                          )}
                        >
                          {day.dayShort}
                        </span>

                        <button
                          type="button"
                          disabled={day.isFuture}
                          aria-pressed={completed}
                          aria-label={
                            day.isFuture
                              ? `${habit.name} on ${day.dateKey} (future date locked)`
                              : `${completed ? 'Undo' : 'Mark'} ${habit.name} for ${day.dateKey}`
                          }
                          title={
                            day.isFuture
                              ? 'Future dates cannot be marked complete'
                              : `${day.dayShort} ${day.dayNumber}: ${completed ? 'Completed' : 'Incomplete'}`
                          }
                          onClick={() => onToggleHabitDate(habit.id, day.dateKey)}
                          className={cn(
                            'flex h-8 w-8 items-center justify-center rounded-xl border transition-all',
                            day.isFuture
                              ? 'cursor-not-allowed border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 text-[var(--text-muted)]/60'
                              : completed
                                ? 'cursor-pointer border-[#10B981] bg-mint text-[#065F46] shadow-2xs hover:opacity-90'
                                : day.isToday
                                  ? 'cursor-pointer border-purple/60 bg-[var(--color-lavender-soft)]/50 text-transparent hover:border-purple hover:bg-[var(--color-lavender-soft)]'
                                  : 'cursor-pointer border-[var(--border-default)] bg-white text-transparent hover:border-lavender hover:bg-[var(--bg-surface-subtle)]',
                          )}
                        >
                          {day.isFuture ? (
                            <Lock className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </li>
            ))}
          </ul>

          {/* Daily Completion Percentages Row */}
          <div className="rounded-xl bg-[var(--bg-surface-subtle)]/70 p-3 md:grid md:grid-cols-[minmax(180px,1fr)_repeat(7,minmax(44px,56px))] md:items-center md:gap-2">
            <span className="mb-2 block text-xs font-semibold text-[var(--text-secondary)] md:mb-0">
              Daily Completion %
            </span>
            <div className="grid grid-cols-7 gap-1.5 md:contents">
              {weekDays.map((day) => {
                const dailyPercent = calculateDailyCompletionPercentage(
                  habits,
                  day.dateKey,
                )
                return (
                  <div key={day.dateKey} className="text-center">
                    <span
                      className={cn(
                        'inline-block rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums',
                        day.isFuture
                          ? 'text-[var(--text-muted)]'
                          : dailyPercent === 100
                            ? 'bg-[var(--color-mint-soft)] text-[#0E6B4B]'
                            : dailyPercent > 0
                              ? 'bg-white text-ink'
                              : 'text-[var(--text-muted)]',
                      )}
                    >
                      {day.isFuture ? '—' : `${dailyPercent}%`}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}
