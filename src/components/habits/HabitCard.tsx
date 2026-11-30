import { CalendarCheck2, Check, Flame, Pencil, Trash2, Trophy } from 'lucide-react'
import type { Habit } from '../../types/habit'
import { cn } from '../../utils/cn'
import {
  calculateCurrentStreak,
  calculateHabitWeeklyProgress,
  calculateLongestStreak,
  calculateTotalCompletedDays,
  getWeekDays,
  HABIT_CATEGORY_BADGE_MAP,
  isHabitCompletedOnDate,
} from '../../utils/habitCalculations'
import { getTodayDateKey } from '../../utils/taskUtils'
import { Badge, Button, ProgressBar } from '../ui'

export interface HabitCardProps {
  habit: Habit
  onToggleToday: (habitId: string) => void
  onEdit: (habit: Habit) => void
  onRequestDelete: (habit: Habit) => void
}

/**
 * Individual habit card displaying today's check-in toggle, streaks, total days, and weekly progress.
 */
export function HabitCard({
  habit,
  onToggleToday,
  onEdit,
  onRequestDelete,
}: HabitCardProps) {
  const todayKey = getTodayDateKey()
  const completedToday = isHabitCompletedOnDate(habit, todayKey)
  const currentStreak = calculateCurrentStreak(habit.completedDates, todayKey)
  const longestStreak = calculateLongestStreak(habit.completedDates, todayKey)
  const totalDays = calculateTotalCompletedDays(habit.completedDates)
  const currentWeekDays = getWeekDays(0, todayKey)
  const weeklyProgress = calculateHabitWeeklyProgress(habit, currentWeekDays)
  const categoryVariant = HABIT_CATEGORY_BADGE_MAP[habit.category]

  return (
    <article
      className={cn(
        'flex flex-col justify-between rounded-2xl border p-5 transition-all duration-150 shadow-[var(--shadow-card)]',
        completedToday
          ? 'border-mint/70 bg-[var(--color-mint-soft)]/35'
          : 'border-[var(--border-subtle)] bg-white hover:border-lavender/60',
      )}
    >
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={categoryVariant} size="sm" dot>
                {habit.category}
              </Badge>
              <Badge variant={completedToday ? 'mint' : 'neutral'} size="sm">
                {completedToday ? 'Done Today' : 'Pending Today'}
              </Badge>
            </div>

            <h3 className="mt-2.5 font-[family-name:var(--font-display)] text-lg font-bold text-ink">
              {habit.name}
            </h3>

            {habit.description && (
              <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                {habit.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(habit)}
              aria-label={`Edit "${habit.name}"`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] transition hover:bg-[var(--color-lavender-soft)] hover:text-[#5B3FD9] cursor-pointer"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onRequestDelete(habit)}
              aria-label={`Delete "${habit.name}"`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] transition hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Streak & Total Metrics */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-white/90 px-3 py-2">
            <span className="flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)]">
              <Flame className="h-3.5 w-3.5 text-[#EA580C]" aria-hidden="true" />
              Current
            </span>
            <p className="mt-0.5 text-sm font-bold tabular-nums text-ink">
              {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-white/90 px-3 py-2">
            <span className="flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)]">
              <Trophy className="h-3.5 w-3.5 text-purple" aria-hidden="true" />
              Longest
            </span>
            <p className="mt-0.5 text-sm font-bold tabular-nums text-ink">
              {longestStreak} {longestStreak === 1 ? 'day' : 'days'}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-white/90 px-3 py-2">
            <span className="flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)]">
              <CalendarCheck2 className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
              Total
            </span>
            <p className="mt-0.5 text-sm font-bold tabular-nums text-ink">
              {totalDays} {totalDays === 1 ? 'day' : 'days'}
            </p>
          </div>
        </div>

        {/* Weekly Progress */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[var(--text-secondary)]">
              Weekly goal: {weeklyProgress.completedInWeek} / {habit.targetDaysPerWeek} days
              {habit.goalTarget ? ` · ${habit.goalTarget}` : ''}
            </span>
            <span className="font-semibold tabular-nums text-ink">
              {weeklyProgress.percentage}%
            </span>
          </div>
          <ProgressBar
            value={weeklyProgress.percentage}
            color={habit.accent}
            size="sm"
            showValue={false}
            ariaLabel={`${habit.name} weekly goal progress`}
          />
        </div>
      </div>

      {/* Today Check-in CTA */}
      <div className="mt-4 border-t border-[var(--border-subtle)] pt-3.5">
        <Button
          fullWidth
          size="sm"
          variant={completedToday ? 'secondary' : 'primary'}
          aria-pressed={completedToday}
          leftIcon={<Check className="h-4 w-4" />}
          onClick={() => onToggleToday(habit.id)}
          className={
            completedToday
              ? 'border-mint bg-[var(--color-mint-soft)] text-[#0E6B4B] hover:bg-[#D1FAE5]'
              : undefined
          }
        >
          {completedToday ? 'Completed Today (Click to Undo)' : 'Mark Complete for Today'}
        </Button>
      </div>
    </article>
  )
}
