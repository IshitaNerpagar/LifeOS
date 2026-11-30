import { createContext } from 'react'
import type { Task, TaskInput, TaskStatisticsData } from '../types/task'

export interface TaskContextValue {
  tasks: Task[]
  stats: TaskStatisticsData
  isLoading: boolean
  syncError: string | null
  syncMode: 'cloud' | 'local'
  addTask: (input: TaskInput) => Promise<Task | null>
  updateTask: (taskId: string, input: TaskInput) => Promise<void>
  toggleTask: (taskId: string) => Promise<void>
  deleteTask: (taskId: string) => Promise<void>
  refreshTasks: () => Promise<void>
  clearDemoTasks: () => void
  clearAllTasks: () => void
  restoreDemoTasks: () => void
}

export const TaskContext = createContext<TaskContextValue | undefined>(undefined)
