import { Award, CheckCircle2, Flame, TrendingUp } from 'lucide-react'
import type { AnalyticsSummary } from '../../types/analytics'
import { Badge, Card, ProgressBar } from '../ui'

export interface AnalyticsOverviewCardsProps {
  summary: AnalyticsSummary
}

/**
 * Top KPI summary cards for the Analytics page, driven by the selected date range.
 */
export function AnalyticsOverviewCards({ summary }: AnalyticsOverviewCardsProps) {
  return (
    <section
      aria-label="Analytics summary metrics"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <Card accent="lavender" padding="md">
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-purple shadow-2xs">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="lavender" size="sm">
            {summary.taskCompletionRate}% rate
          </Badge>
        </div>
        <p className="mt-4 text-xs font-medium text-[var(--text-secondary)]">
          Tasks Completed
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums text-ink">
          {summary.completedTasks}
          <span className="ml-1 text-base font-medium text-[var(--text-muted)]">
            / {summary.totalTasks}
          </span>
        </p>
        <p className="mt-2 text-xs text-[var(--text-secondary)] tabular-nums">
          {summary.pendingTasks} pending · {summary.overdueTasks} overdue
        </p>
      </Card>

      <Card accent="mint" padding="md">
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-[#10B981] shadow-2xs">
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="mint" size="sm">
            Consistency
          </Badge>
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-2">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Habit Completion
          </p>
          <span className="font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums text-ink">
            {summary.habitCompletionRate}%
          </span>
        </div>
        <div className="mt-2">
          <ProgressBar
            value={summary.habitCompletionRate}
            color="mint"
            size="sm"
            showValue={false}
            ariaLabel="Habit completion rate in selected range"
          />
        </div>
      </Card>

      <Card accent="peach" padding="md">
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-[#EA580C] shadow-2xs">
            <Flame className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="peach" size="sm">
            Streaks
          </Badge>
        </div>
        <p className="mt-4 text-xs font-medium text-[var(--text-secondary)]">
          Best Habit Streaks
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums text-ink">
          {summary.bestCurrentStreak}
          <span className="ml-1 text-base font-medium text-[var(--text-muted)]">
            d active
          </span>
        </p>
        <p className="mt-2 text-xs text-[var(--text-secondary)] tabular-nums">
          Longest recorded: {summary.bestLongestStreak} days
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
            Weekly Productivity Score
          </p>
          <span className="font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums text-ink">
            {summary.weeklyProductivityScore}
            <span className="text-sm font-medium text-[var(--text-muted)]">/100</span>
          </span>
        </div>
        <div className="mt-2">
          <ProgressBar
            value={summary.weeklyProductivityScore}
            color="blue"
            size="sm"
            showValue={false}
            ariaLabel="Weekly productivity score"
          />
        </div>
      </Card>
    </section>
  )
}
