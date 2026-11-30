export type TaskPriority = 'high' | 'medium' | 'low'

export type TaskCategory = 'Study' | 'Personal' | 'Work' | 'Other'

export type TaskStatusFilter =
  | 'all'
  | 'pending'
  | 'completed'
  | 'high'
  | 'medium'
  | 'low'

export type TaskCategoryFilter = 'all' | TaskCategory

export type TaskSortOption = 'dueDate' | 'priority' | 'recent'

export interface Task {
  id: string
  title: string
  description: string
  priority: TaskPriority
  category: TaskCategory
  /** Local calendar date in YYYY-MM-DD format */
  dueDate: string
  /** Optional local time in HH:mm (24-hour) format */
  dueTime?: string
  /** Optional estimated effort in minutes (used by AI Daily Planner) */
  estimatedMinutes?: number
  completed: boolean
  /** ISO timestamp recorded when the task was created */
  createdAt: string
}

export interface TaskInput {
  title: string
  description: string
  priority: TaskPriority
  category: TaskCategory
  dueDate: string
  dueTime?: string
  estimatedMinutes?: number
}

export interface TaskStatisticsData {
  total: number
  completed: number
  pending: number
  overdue: number
}
