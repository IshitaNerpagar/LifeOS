import { Award, CheckCircle2, Flame, Repeat } from 'lucide-react'
import type { HabitStatisticsData } from '../../types/habit'
import { Badge, Card, ProgressBar } from '../ui'

export interface HabitStatisticsProps {
  stats: HabitStatisticsData
}

/**
 * Displays live habit KPIs: active count, today's completions, best current streak, and weekly rate.
 */
export function HabitStatistics({ stats }: HabitStatisticsProps) {
  return (
    <section
      aria-label="Habit statistics"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <Card accent="lavender" padding="md">
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-purple shadow-2xs">
            <Repeat className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="lavender" size="sm">
            Active
          </Badge>
        </div>
        <p className="mt-4 text-xs font-medium text-[var(--text-secondary)]">
          Total Active Habits
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums text-ink">
          {stats.totalActive}
        </p>
      </Card>

      <Card accent="mint" padding="md">
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-[#10B981] shadow-2xs">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="mint" size="sm">
            Today
          </Badge>
        </div>
        <p className="mt-4 text-xs font-medium text-[var(--text-secondary)]">
          Completed Today
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums text-ink">
          {stats.completedToday}
          <span className="ml-1 text-base font-medium text-[var(--text-muted)]">
            / {stats.totalActive}
          </span>
        </p>
      </Card>

      <Card accent="peach" padding="md">
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-[#EA580C] shadow-2xs">
            <Flame className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="peach" size="sm">
            Best Active
          </Badge>
        </div>
        <p className="mt-4 text-xs font-medium text-[var(--text-secondary)]">
          Current Best Streak
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums text-ink">
          {stats.bestCurrentStreak}
          <span className="ml-1 text-base font-medium text-[var(--text-muted)]">
            days
          </span>
        </p>
      </Card>

      <Card accent="blue" padding="md">
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-[#2563EB] shadow-2xs">
            <Award className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="blue" size="sm">
            This Week
          </Badge>
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-2">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Weekly Completion Rate
          </p>
          <span className="font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums text-ink">
            {stats.weeklyCompletionRate}%
          </span>
        </div>
        <div className="mt-2">
          <ProgressBar
            value={stats.weeklyCompletionRate}
            color="blue"
            size="sm"
            showValue={false}
            ariaLabel="Overall weekly habit completion rate"
          />
        </div>
      </Card>
    </section>
  )
}
