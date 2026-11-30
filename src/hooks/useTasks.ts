import { useContext } from 'react'
import { TaskContext, type TaskContextValue } from '../context/taskContextDef'

/**
 * Custom hook to access shared LifeOS tasks and CRUD actions.
 */
export function useTasks(): TaskContextValue {
  const context = useContext(TaskContext)
  if (!context) {
    throw new Error('useTasks must be used inside a <TaskProvider>.')
  }
  return context
}
