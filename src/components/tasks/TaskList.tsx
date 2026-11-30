import { ClipboardList, Plus, RotateCcw } from 'lucide-react'
import type { Task } from '../../types/task'
import { Button, Card } from '../ui'
import { TaskCard } from './TaskCard'

export interface TaskListProps {
  tasks: Task[]
  totalTaskCount: number
  onToggleTask: (taskId: string) => void
  onEditTask: (task: Task) => void
  onRequestDelete: (task: Task) => void
  onCreateTask: () => void
  onResetFilters: () => void
}

/**
 * Renders the filtered task cards or a helpful empty state when no tasks match.
 */
export function TaskList({
  tasks,
  totalTaskCount,
  onToggleTask,
  onEditTask,
  onRequestDelete,
  onCreateTask,
  onResetFilters,
}: TaskListProps) {
  if (totalTaskCount === 0) {
    return (
      <Card padding="lg">
        <div className="flex flex-col items-center py-8 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-lavender-soft)] text-purple">
            <ClipboardList className="h-6 w-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-ink">
            No tasks yet
          </h3>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-secondary)]">
            Create your first task to start planning your day and tracking progress across LifeOS.
          </p>
          <div className="mt-5">
            <Button
              variant="primary"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={onCreateTask}
            >
              Add Task
            </Button>
          </div>
        </div>
      </Card>
    )
  }

  if (tasks.length === 0) {
    return (
      <Card padding="lg">
        <div className="flex flex-col items-center py-8 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-blue-soft)] text-[#2563EB]">
            <ClipboardList className="h-6 w-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-ink">
            No matching tasks
          </h3>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-secondary)]">
            Try adjusting your search query, status filter, or category selection.
          </p>
          <div className="mt-5">
            <Button
              variant="secondary"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              onClick={onResetFilters}
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <section aria-label="Task list" className="space-y-3">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onToggle={onToggleTask}
          onEdit={onEditTask}
          onRequestDelete={onRequestDelete}
        />
      ))}
    </section>
  )
}
