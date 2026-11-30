import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Plus, X } from 'lucide-react'
import { useTasks } from '../../hooks/useTasks'
import type {
  Task,
  TaskCategoryFilter,
  TaskInput,
  TaskSortOption,
  TaskStatusFilter,
} from '../../types/task'
import { PRIORITY_BADGE_MAP } from '../../utils/taskUtils'
import { Button, Modal } from '../ui'
import { TaskFilters } from './TaskFilters'
import { TaskForm } from './TaskForm'
import { TaskList } from './TaskList'
import { TaskStatistics } from './TaskStatistics'

/**
 * Full Task Management page supporting CRUD, search, filtering, sorting, and live statistics.
 */
export function TasksPage() {
  const { tasks, stats, addTask, updateTask, toggleTask, deleteTask } = useTasks()

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState<TaskCategoryFilter>('all')
  const [sortBy, setSortBy] = useState<TaskSortOption>('dueDate')

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!feedbackMessage) return
    const timer = window.setTimeout(() => setFeedbackMessage(null), 3500)
    return () => window.clearTimeout(timer)
  }, [feedbackMessage])

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'all' ||
    categoryFilter !== 'all'

  const filteredAndSortedTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    const filtered = tasks.filter((task) => {
      if (normalizedQuery && !task.title.toLowerCase().includes(normalizedQuery)) {
        return false
      }
      if (categoryFilter !== 'all' && task.category !== categoryFilter) {
        return false
      }
      switch (statusFilter) {
        case 'pending':
          return !task.completed
        case 'completed':
          return task.completed
        case 'high':
        case 'medium':
        case 'low':
          return task.priority === statusFilter
        default:
          return true
      }
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'priority') {
        const weightDiff =
          PRIORITY_BADGE_MAP[b.priority].weight -
          PRIORITY_BADGE_MAP[a.priority].weight
        if (weightDiff !== 0) return weightDiff
        return a.dueDate.localeCompare(b.dueDate)
      }

      if (sortBy === 'recent') {
        return b.createdAt.localeCompare(a.createdAt)
      }

      const dateDiff = a.dueDate.localeCompare(b.dueDate)
      if (dateDiff !== 0) return dateDiff
      return (a.dueTime ?? '23:59').localeCompare(b.dueTime ?? '23:59')
    })
  }, [tasks, searchQuery, statusFilter, categoryFilter, sortBy])

  const handleResetFilters = () => {
    setSearchQuery('')
    setStatusFilter('all')
    setCategoryFilter('all')
  }

  const handleOpenCreate = () => {
    setEditingTask(null)
    setIsFormOpen(true)
  }

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task)
    setIsFormOpen(true)
  }

  const handleFormSubmit = async (input: TaskInput) => {
    if (editingTask) {
      await updateTask(editingTask.id, input)
      setFeedbackMessage(`Updated "${input.title}".`)
    } else {
      const created = await addTask(input)
      if (created) {
        setFeedbackMessage(`Created "${input.title}".`)
      }
    }
    setIsFormOpen(false)
    setEditingTask(null)
  }

  const handleToggle = async (taskId: string) => {
    const target = tasks.find((task) => task.id === taskId)
    await toggleTask(taskId)
    if (target) {
      setFeedbackMessage(
        target.completed
          ? `Marked "${target.title}" as pending.`
          : `Completed "${target.title}"!`,
      )
    }
  }

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return
    const deletedTitle = taskToDelete.title
    await deleteTask(taskToDelete.id)
    setTaskToDelete(null)
    setFeedbackMessage(`Deleted "${deletedTitle}".`)
  }

  return (
    <main className="space-y-6">
      {/* Page Header & Primary Action */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-ink">
            My Tasks
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Create, organize, and track your tasks — every change updates your Dashboard automatically.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={handleOpenCreate}
        >
          Add Task
        </Button>
      </div>

      {/* Success Feedback Banner */}
      {feedbackMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-mint/70 bg-[var(--color-mint-soft)] px-4 py-3 text-sm font-medium text-[#0E6B4B] shadow-2xs"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{feedbackMessage}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 text-[#0E6B4B]/80 hover:bg-white/60 hover:text-[#0E6B4B] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Live Task Statistics */}
      <TaskStatistics stats={stats} />

      {/* Search, Filters & Sorting */}
      <TaskFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onResetFilters={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
        resultCount={filteredAndSortedTasks.length}
        totalCount={tasks.length}
      />

      {/* Task List */}
      <TaskList
        tasks={filteredAndSortedTasks}
        totalTaskCount={tasks.length}
        onToggleTask={handleToggle}
        onEditTask={handleOpenEdit}
        onRequestDelete={setTaskToDelete}
        onCreateTask={handleOpenCreate}
        onResetFilters={handleResetFilters}
      />

      {/* Create / Edit Modal */}
      {isFormOpen && (
        <TaskForm
          key={editingTask?.id ?? 'new-task'}
          isOpen={isFormOpen}
          editingTask={editingTask}
          onClose={() => {
            setIsFormOpen(false)
            setEditingTask(null)
          }}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
        title="Delete this task?"
        description="This action removes the task from your list and updates your dashboard statistics."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-5">
          {taskToDelete && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/75 px-4 py-3 text-sm font-medium text-ink">
              {taskToDelete.title}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setTaskToDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleConfirmDelete}
              className="bg-[#DC2626] hover:bg-[#B91C1C] active:bg-[#991B1B]"
            >
              Delete Task
            </Button>
          </div>
        </div>
      </Modal>
    </main>
  )
}
