import { CheckCircle2, Clock, ListTodo, TrendingUp } from 'lucide-react'
import { Badge, Card, ProgressBar } from '../ui'

export interface OverviewCardsProps {
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  progressPercent: number
}

/**
 * Four pastel KPI summary cards displaying live task counts and daily progress.
 */
export function OverviewCards({
  totalTasks,
  completedTasks,
  pendingTasks,
  progressPercent,
}: OverviewCardsProps) {
  return (
    <section
      aria-label="Daily overview metrics"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <Card accent="lavender" padding="md" interactive>
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-purple shadow-2xs">
            <ListTodo className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="lavender" size="sm">
            Today
          </Badge>
        </div>
        <p className="mt-4 text-xs font-medium text-[var(--text-secondary)]">
          Total Tasks
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums text-ink">
          {totalTasks}
        </p>
      </Card>

      <Card accent="mint" padding="md" interactive>
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-[#10B981] shadow-2xs">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="mint" size="sm">
            Done
          </Badge>
        </div>
        <p className="mt-4 text-xs font-medium text-[var(--text-secondary)]">
          Completed Tasks
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums text-ink">
          {completedTasks}
        </p>
      </Card>

      <Card accent="peach" padding="md" interactive>
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-[#EA580C] shadow-2xs">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="peach" size="sm">
            Remaining
          </Badge>
        </div>
        <p className="mt-4 text-xs font-medium text-[var(--text-secondary)]">
          Pending Tasks
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums text-ink">
          {pendingTasks}
        </p>
      </Card>

      <Card accent="blue" padding="md" interactive>
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-[#2563EB] shadow-2xs">
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="blue" size="sm">
            Daily Goal
          </Badge>
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-2">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Overall Progress
          </p>
          <span className="font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums text-ink">
            {progressPercent}%
          </span>
        </div>
        <div className="mt-2">
          <ProgressBar
            value={progressPercent}
            color="blue"
            size="sm"
            showValue={false}
            ariaLabel="Overall daily task progress"
          />
        </div>
      </Card>
    </section>
  )
}
