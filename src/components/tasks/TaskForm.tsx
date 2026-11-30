import { useState, type FormEvent } from 'react'
import type {
  Task,
  TaskCategory,
  TaskInput,
  TaskPriority,
} from '../../types/task'
import { cn } from '../../utils/cn'
import { getTodayDateKey, TASK_CATEGORIES } from '../../utils/taskUtils'
import { Button, Input, Modal } from '../ui'

const PRIORITY_OPTIONS: Array<{ value: TaskPriority; label: string }> = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
]

export interface TaskFormProps {
  isOpen: boolean
  editingTask: Task | null
  onClose: () => void
  onSubmit: (input: TaskInput) => void
}

/**
 * Modal form used for both creating a new task and editing an existing task.
 */
export function TaskForm({
  isOpen,
  editingTask,
  onClose,
  onSubmit,
}: TaskFormProps) {
  const [title, setTitle] = useState(editingTask?.title ?? '')
  const [description, setDescription] = useState(editingTask?.description ?? '')
  const [priority, setPriority] = useState<TaskPriority>(
    editingTask?.priority ?? 'medium',
  )
  const [category, setCategory] = useState<TaskCategory>(
    editingTask?.category ?? 'Work',
  )
  const [dueDate, setDueDate] = useState(
    editingTask?.dueDate ?? getTodayDateKey(),
  )
  const [dueTime, setDueTime] = useState(editingTask?.dueTime ?? '')
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    String(editingTask?.estimatedMinutes ?? 30),
  )
  const [errors, setErrors] = useState<{ title?: string; dueDate?: string }>({})

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: { title?: string; dueDate?: string } = {}

    if (title.trim().length < 2) {
      nextErrors.title = 'Please enter a task title (at least 2 characters).'
    }
    if (!dueDate) {
      nextErrors.dueDate = 'Please select a due date.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      priority,
      category,
      dueDate,
      dueTime: dueTime || undefined,
      estimatedMinutes: Number(estimatedMinutes) || 30,
    })
  }

  const isEditing = Boolean(editingTask)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Task' : 'Create New Task'}
      description={
        isEditing
          ? 'Update task details, priority, category, or due date.'
          : 'Add a task to organize your day in LifeOS.'
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Task Title"
          placeholder="e.g., Prepare biology study outline"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value)
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }))
          }}
          error={errors.title}
          required
          autoFocus
        />

        <div>
          <label
            htmlFor="task-description"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Description
          </label>
          <textarea
            id="task-description"
            rows={3}
            placeholder="Add helpful context or checklist notes (optional)..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="w-full rounded-xl border border-[var(--border-default)] bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-[var(--text-muted)] transition hover:border-lavender focus:border-purple focus:outline-none focus:ring-3 focus:ring-purple/15"
          />
        </div>

        {/* Priority & Category */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="mb-1.5 block text-sm font-medium text-ink">
              Priority
            </span>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Task priority">
              {PRIORITY_OPTIONS.map((option) => {
                const isSelected = priority === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setPriority(option.value)}
                    className={cn(
                      'rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer',
                      isSelected
                        ? 'border-purple bg-[var(--color-purple-soft)] text-[#5B3FD9]'
                        : 'border-[var(--border-default)] bg-white text-[var(--text-secondary)] hover:border-lavender hover:text-ink',
                    )}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="task-category"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Category
            </label>
            <select
              id="task-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as TaskCategory)}
              className="w-full rounded-xl border border-[var(--border-default)] bg-white px-3.5 py-2 text-sm font-medium text-ink transition hover:border-lavender focus:border-purple focus:outline-none focus:ring-3 focus:ring-purple/15 cursor-pointer"
            >
              {TASK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Due Date, Time & Duration */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(event) => {
              setDueDate(event.target.value)
              if (errors.dueDate) {
                setErrors((prev) => ({ ...prev, dueDate: undefined }))
              }
            }}
            error={errors.dueDate}
            required
          />

          <Input
            label="Time (Optional)"
            type="time"
            value={dueTime}
            onChange={(event) => setDueTime(event.target.value)}
          />

          <div>
            <label
              htmlFor="task-duration"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Est. Duration
            </label>
            <select
              id="task-duration"
              value={estimatedMinutes}
              onChange={(event) => setEstimatedMinutes(event.target.value)}
              className="w-full rounded-xl border border-[var(--border-default)] bg-white px-3.5 py-2.5 text-sm font-medium text-ink transition hover:border-lavender focus:border-purple focus:outline-none focus:ring-3 focus:ring-purple/15 cursor-pointer"
            >
              <option value="15">15 min</option>
              <option value="30">30 min</option>
              <option value="45">45 min</option>
              <option value="60">60 min</option>
              <option value="90">90 min</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-4">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {isEditing ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
