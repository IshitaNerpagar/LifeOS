import { ArrowRight, Check, Flame } from 'lucide-react'
import type { Habit } from '../../types/habit'
import { cn } from '../../utils/cn'
import {
  calculateCurrentStreak,
  calculateHabitWeeklyProgress,
  getWeekDays,
  isHabitCompletedOnDate,
} from '../../utils/habitCalculations'
import { getTodayDateKey } from '../../utils/taskUtils'
import { Badge, Button, Card, ProgressBar } from '../ui'

export interface HabitTrackerProps {
  habits: Habit[]
  onToggleHabit: (habitId: string) => void
  onViewAllHabits?: () => void
}

/**
 * Dashboard habit check-in card backed by shared HabitContext data and streak math.
 */
export function HabitTracker({
  habits,
  onToggleHabit,
  onViewAllHabits,
}: HabitTrackerProps) {
  const todayKey = getTodayDateKey()
  const currentWeekDays = getWeekDays(0, todayKey)
  const completedTodayCount = habits.filter((habit) =>
    isHabitCompletedOnDate(habit, todayKey),
  ).length
  const visibleHabits = habits.slice(0, 4)

  return (
    <Card
      title="Habit Tracker"
      description="Small daily wins build lasting momentum."
      headerAction={
        <div className="flex items-center gap-2">
          <Badge variant="mint" dot>
            {completedTodayCount}/{habits.length} today
          </Badge>
          {onViewAllHabits && (
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              onClick={onViewAllHabits}
            >
              View all
            </Button>
          )}
        </div>
      }
    >
      {visibleHabits.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface-subtle)]/40 px-4 py-6 text-center">
          <p className="text-sm font-medium text-ink">No habits tracked yet</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Open Habits to create your first daily routine.
          </p>
        </div>
      ) : (
        <ul className="space-y-3.5" aria-label="Daily habits">
          {visibleHabits.map((habit) => {
            const completedToday = isHabitCompletedOnDate(habit, todayKey)
            const currentStreak = calculateCurrentStreak(
              habit.completedDates,
              todayKey,
            )
            const weeklyProgress = calculateHabitWeeklyProgress(
              habit,
              currentWeekDays,
            )

            return (
              <li
                key={habit.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/35 p-3.5 transition-colors hover:border-lavender/50"
              >
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={completedToday}
                      aria-label={`Toggle habit "${habit.name}" for today`}
                      onClick={() => onToggleHabit(habit.id)}
                      className={cn(
                        'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-all cursor-pointer',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple/40',
                        completedToday
                          ? 'border-[#10B981] bg-mint text-[#065F46] shadow-2xs'
                          : 'border-[var(--border-default)] bg-white text-transparent hover:border-purple',
                      )}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                    </button>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">{habit.name}</p>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {habit.goalTarget ? `${habit.goalTarget} · ` : ''}
                        {weeklyProgress.completedInWeek}/{habit.targetDaysPerWeek} days this week
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge variant={completedToday ? 'mint' : 'neutral'} size="sm">
                      {completedToday ? 'Completed' : 'Pending'}
                    </Badge>
                    <span
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--color-peach-soft)] px-2 py-0.5 text-[11px] font-semibold text-[#9C441A] tabular-nums"
                      title="Current streak"
                    >
                      <Flame className="h-3 w-3" aria-hidden="true" />
                      {currentStreak}d
                    </span>
                  </div>
                </div>

                <div className="mt-3">
                  <ProgressBar
                    value={weeklyProgress.percentage}
                    color={habit.accent}
                    size="sm"
                    showValue
                    ariaLabel={`${habit.name} weekly progress`}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
