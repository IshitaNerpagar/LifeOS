import { CalendarClock, Check, Pencil, Trash2 } from 'lucide-react'
import type { Task } from '../../types/task'
import { cn } from '../../utils/cn'
import {
  CATEGORY_BADGE_MAP,
  formatTaskDueDate,
  isTaskOverdue,
  PRIORITY_BADGE_MAP,
} from '../../utils/taskUtils'
import { Badge } from '../ui'

export interface TaskCardProps {
  task: Task
  onToggle: (taskId: string) => void
  onEdit: (task: Task) => void
  onRequestDelete: (task: Task) => void
}

/**
 * Individual interactive task card displaying title, description, badges, due date, and actions.
 */
export function TaskCard({
  task,
  onToggle,
  onEdit,
  onRequestDelete,
}: TaskCardProps) {
  const priorityInfo = PRIORITY_BADGE_MAP[task.priority]
  const categoryVariant = CATEGORY_BADGE_MAP[task.category]
  const overdue = isTaskOverdue(task)

  return (
    <article
      className={cn(
        'rounded-2xl border p-4 transition-all duration-150 shadow-[var(--shadow-sm)]',
        task.completed
          ? 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60'
          : overdue
            ? 'border-peach/80 bg-white hover:shadow-[var(--shadow-card)]'
            : 'border-[var(--border-subtle)] bg-white hover:border-lavender/60 hover:shadow-[var(--shadow-card)]',
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <button
            type="button"
            role="checkbox"
            aria-checked={task.completed}
            aria-label={`Mark "${task.title}" as ${task.completed ? 'pending' : 'completed'}`}
            onClick={() => onToggle(task.id)}
            className={cn(
              'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all cursor-pointer',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple/40',
              task.completed
                ? 'border-[#10B981] bg-mint text-[#065F46]'
                : 'border-[var(--border-default)] bg-white hover:border-purple',
            )}
          >
            {task.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                className={cn(
                  'text-base font-semibold transition-colors',
                  task.completed
                    ? 'text-[var(--text-muted)] line-through'
                    : 'text-ink',
                )}
              >
                {task.title}
              </h3>

              {overdue && (
                <Badge variant="peach" size="sm" dot>
                  Overdue
                </Badge>
              )}
              {task.completed && (
                <Badge variant="mint" size="sm" dot>
                  Completed
                </Badge>
              )}
            </div>

            {task.description && (
              <p
                className={cn(
                  'mt-1 text-sm leading-relaxed',
                  task.completed
                    ? 'text-[var(--text-muted)]'
                    : 'text-[var(--text-secondary)]',
                )}
              >
                {task.description}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge variant={priorityInfo.variant} size="sm" dot>
                {priorityInfo.label} Priority
              </Badge>
              <Badge variant={categoryVariant} size="sm">
                {task.category}
              </Badge>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums',
                  overdue
                    ? 'bg-[var(--color-peach-soft)] text-[#9C441A]'
                    : 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]',
                )}
              >
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                {formatTaskDueDate(task.dueDate, task.dueTime)}
              </span>
            </div>
          </div>
        </div>

        {/* Edit & Delete Actions */}
        <div className="flex items-center gap-1.5 self-end sm:self-start shrink-0">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit "${task.title}"`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[var(--text-secondary)] transition hover:border-lavender/50 hover:bg-[var(--color-lavender-soft)] hover:text-[#5B3FD9] cursor-pointer"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onRequestDelete(task)}
            aria-label={`Delete "${task.title}"`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[var(--text-secondary)] transition hover:border-[#FCA5A5] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  )
}
