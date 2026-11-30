import { AlertTriangle, CheckCircle2, Clock, ListTodo } from 'lucide-react'
import type { TaskStatisticsData } from '../../types/task'
import { Badge, Card } from '../ui'

export interface TaskStatisticsProps {
  stats: TaskStatisticsData
}

/**
 * Displays live counts for Total, Completed, Pending, and Overdue tasks.
 */
export function TaskStatistics({ stats }: TaskStatisticsProps) {
  return (
    <section
      aria-label="Task statistics"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <Card accent="lavender" padding="md">
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-purple shadow-2xs">
            <ListTodo className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="lavender" size="sm">
            All
          </Badge>
        </div>
        <p className="mt-4 text-xs font-medium text-[var(--text-secondary)]">
          Total Tasks
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums text-ink">
          {stats.total}
        </p>
      </Card>

      <Card accent="mint" padding="md">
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
          {stats.completed}
        </p>
      </Card>

      <Card accent="blue" padding="md">
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-[#2563EB] shadow-2xs">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="blue" size="sm">
            Active
          </Badge>
        </div>
        <p className="mt-4 text-xs font-medium text-[var(--text-secondary)]">
          Pending Tasks
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums text-ink">
          {stats.pending}
        </p>
      </Card>

      <Card accent="peach" padding="md">
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-[#EA580C] shadow-2xs">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant={stats.overdue > 0 ? 'peach' : 'neutral'} size="sm">
            {stats.overdue > 0 ? 'Attention' : 'On track'}
          </Badge>
        </div>
        <p className="mt-4 text-xs font-medium text-[var(--text-secondary)]">
          Overdue Tasks
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums text-ink">
          {stats.overdue}
        </p>
      </Card>
    </section>
  )
}
