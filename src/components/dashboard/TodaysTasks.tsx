import { ArrowRight, Check, Clock } from 'lucide-react'
import type { Task } from '../../types/task'
import { cn } from '../../utils/cn'
import {
  formatTaskDueDate,
  isTaskOverdue,
  PRIORITY_BADGE_MAP,
} from '../../utils/taskUtils'
import { Badge, Button, Card } from '../ui'

export interface TodaysTasksProps {
  tasks: Task[]
  onToggleTask: (taskId: string) => void
  onViewAllTasks: () => void
}

/**
 * Interactive checklist card for the Dashboard, backed by the shared TaskContext.
 */
export function TodaysTasks({
  tasks,
  onToggleTask,
  onViewAllTasks,
}: TodaysTasksProps) {
  const completedCount = tasks.filter((task) => task.completed).length
  const visibleTasks = tasks.slice(0, 5)

  return (
    <Card
      title="Today's Tasks"
      description={`${completedCount} of ${tasks.length} completed — click any task to update your progress.`}
      headerAction={
        <Button
          variant="ghost"
          size="sm"
          rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
          onClick={onViewAllTasks}
        >
          View all tasks
        </Button>
      }
    >
      {visibleTasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface-subtle)]/40 px-4 py-6 text-center">
          <p className="text-sm font-medium text-ink">No tasks scheduled yet</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Open My Tasks to add your first task.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5" aria-label="Today's task list">
          {visibleTasks.map((task) => {
            const priorityInfo = PRIORITY_BADGE_MAP[task.priority]
            const overdue = isTaskOverdue(task)

            return (
              <li key={task.id}>
                <div
                  className={cn(
                    'flex flex-col gap-3 rounded-xl border px-3.5 py-3 transition-all duration-150 sm:flex-row sm:items-center sm:justify-between',
                    task.completed
                      ? 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/55'
                      : 'border-[var(--border-subtle)] bg-white hover:border-lavender/60 hover:bg-[var(--color-lavender-soft)]/25',
                  )}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={task.completed}
                      aria-label={`Mark "${task.title}" as ${task.completed ? 'pending' : 'completed'}`}
                      onClick={() => onToggleTask(task.id)}
                      className={cn(
                        'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all cursor-pointer',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple/40',
                        task.completed
                          ? 'border-[#10B981] bg-mint text-[#065F46]'
                          : 'border-[var(--border-default)] bg-white hover:border-purple',
                      )}
                    >
                      {task.completed && (
                        <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <p
                        className={cn(
                          'text-sm font-medium transition-colors',
                          task.completed
                            ? 'text-[var(--text-muted)] line-through'
                            : 'text-ink',
                        )}
                      >
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {formatTaskDueDate(task.dueDate, task.dueTime)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{task.category}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pl-8 sm:pl-0 shrink-0">
                    <Badge variant={priorityInfo.variant} size="sm" dot>
                      {priorityInfo.label}
                    </Badge>
                    <Badge
                      variant={task.completed ? 'mint' : overdue ? 'peach' : 'neutral'}
                      size="sm"
                    >
                      {task.completed ? 'Done' : overdue ? 'Overdue' : 'Pending'}
                    </Badge>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
