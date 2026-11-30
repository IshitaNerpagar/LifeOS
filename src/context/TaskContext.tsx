import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { INITIAL_TASKS } from '../data/dashboardData'
import { useAuth } from '../hooks/useAuth'
import { usePersistentCollection } from '../hooks/usePersistentCollection'
import {
  createTaskRemote,
  deleteTaskRemote,
  fetchTasksRemote,
  toggleTaskRemote,
  updateTaskRemote,
} from '../services/cloudDataService'
import type { Task, TaskInput, TaskStatisticsData } from '../types/task'
import { STORAGE_KEYS } from '../utils/storage'
import { getTodayDateKey, isTaskOverdue } from '../utils/taskUtils'
import { TaskContext, type TaskContextValue } from './taskContextDef'

function createTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `task-${crypto.randomUUID()}`
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function isValidTask(item: unknown): item is Task {
  if (!item || typeof item !== 'object') return false
  const candidate = item as Record<string, unknown>
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.priority === 'string' &&
    typeof candidate.category === 'string' &&
    typeof candidate.dueDate === 'string' &&
    typeof candidate.completed === 'boolean'
  )
}

/**
 * Provides shared task state backed by Supabase when authenticated or localStorage in local mode.
 */
export function TaskProvider({ children }: { children: ReactNode }) {
  const { user, isConfigured } = useAuth()
  const isCloudMode = Boolean(isConfigured && user)

  const {
    items: localTasks,
    setItems: setLocalTasks,
    clearDemoItems: clearDemoTasks,
    clearAllItems: clearAllTasks,
    restoreDemoItems: restoreDemoTasks,
  } = usePersistentCollection<Task>({
    storageKey: STORAGE_KEYS.TASKS,
    seedData: INITIAL_TASKS,
    validateItem: isValidTask,
  })

  const [cloudTasks, setCloudTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  const inFlightKeysRef = useRef<Set<string>>(new Set())

  const refreshTasks = useCallback(async () => {
    if (!user || !isConfigured) return
    setIsLoading(true)
    setSyncError(null)
    try {
      const remoteTasks = await fetchTasksRemote(user.id)
      setCloudTasks(remoteTasks)
    } catch (error) {
      setSyncError(
        error instanceof Error ? error.message : 'Failed to load cloud tasks.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [user, isConfigured])

  useEffect(() => {
    if (!isCloudMode || !user) return
    let active = true
    void (async () => {
      try {
        const remoteTasks = await fetchTasksRemote(user.id)
        if (!active) return
        setCloudTasks(remoteTasks)
        setSyncError(null)
      } catch (error) {
        if (!active) return
        setSyncError(
          error instanceof Error ? error.message : 'Failed to load cloud tasks.',
        )
      } finally {
        if (active) setIsLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [isCloudMode, user])

  const tasks = isCloudMode ? cloudTasks : localTasks
  const effectiveLoading = isCloudMode ? isLoading : false
  const effectiveError = isCloudMode ? syncError : null

  const stats = useMemo<TaskStatisticsData>(() => {
    const todayKey = getTodayDateKey()
    const total = tasks.length
    const completed = tasks.filter((task) => task.completed).length
    const pending = total - completed
    const overdue = tasks.filter((task) => isTaskOverdue(task, todayKey)).length
    return { total, completed, pending, overdue }
  }, [tasks])

  const addTask = useCallback(
    async (input: TaskInput): Promise<Task | null> => {
      if (isCloudMode && user) {
        const opKey = `add:${input.title.trim()}:${input.dueDate}`
        if (inFlightKeysRef.current.has(opKey)) return null
        inFlightKeysRef.current.add(opKey)
        setSyncError(null)
        try {
          const created = await createTaskRemote(user.id, input)
          setCloudTasks((prev) => [created, ...prev])
          return created
        } catch (error) {
          setSyncError(
            error instanceof Error ? error.message : 'Failed to create task.',
          )
          return null
        } finally {
          inFlightKeysRef.current.delete(opKey)
        }
      }

      const newTask: Task = {
        id: createTaskId(),
        title: input.title.trim(),
        description: input.description.trim(),
        priority: input.priority,
        category: input.category,
        dueDate: input.dueDate,
        dueTime: input.dueTime || undefined,
        estimatedMinutes: input.estimatedMinutes ?? 30,
        completed: false,
        createdAt: new Date().toISOString(),
      }
      setLocalTasks((prev) => [newTask, ...prev])
      return newTask
    },
    [isCloudMode, user, setLocalTasks],
  )

  const updateTask = useCallback(
    async (taskId: string, input: TaskInput) => {
      if (isCloudMode && user) {
        const opKey = `update:${taskId}`
        if (inFlightKeysRef.current.has(opKey)) return
        inFlightKeysRef.current.add(opKey)
        setSyncError(null)
        try {
          const updated = await updateTaskRemote(user.id, taskId, input)
          setCloudTasks((prev) =>
            prev.map((task) => (task.id === taskId ? updated : task)),
          )
        } catch (error) {
          setSyncError(
            error instanceof Error ? error.message : 'Failed to update task.',
          )
        } finally {
          inFlightKeysRef.current.delete(opKey)
        }
        return
      }

      setLocalTasks((prev) =>
        prev.map((task) =>
          task.id === taskId
            ? {
                ...task,
                title: input.title.trim(),
                description: input.description.trim(),
                priority: input.priority,
                category: input.category,
                dueDate: input.dueDate,
                dueTime: input.dueTime || undefined,
                estimatedMinutes: input.estimatedMinutes ?? task.estimatedMinutes ?? 30,
              }
            : task,
        ),
      )
    },
    [isCloudMode, user, setLocalTasks],
  )

  const toggleTask = useCallback(
    async (taskId: string) => {
      if (isCloudMode && user) {
        const target = cloudTasks.find((t) => t.id === taskId)
        if (!target) return
        const opKey = `toggle:${taskId}`
        if (inFlightKeysRef.current.has(opKey)) return
        inFlightKeysRef.current.add(opKey)
        setSyncError(null)
        try {
          const updated = await toggleTaskRemote(
            user.id,
            taskId,
            !target.completed,
          )
          setCloudTasks((prev) =>
            prev.map((task) => (task.id === taskId ? updated : task)),
          )
        } catch (error) {
          setSyncError(
            error instanceof Error ? error.message : 'Failed to update task status.',
          )
        } finally {
          inFlightKeysRef.current.delete(opKey)
        }
        return
      }

      setLocalTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, completed: !task.completed } : task,
        ),
      )
    },
    [isCloudMode, user, cloudTasks, setLocalTasks],
  )

  const deleteTask = useCallback(
    async (taskId: string) => {
      if (isCloudMode && user) {
        const opKey = `delete:${taskId}`
        if (inFlightKeysRef.current.has(opKey)) return
        inFlightKeysRef.current.add(opKey)
        setSyncError(null)
        try {
          await deleteTaskRemote(user.id, taskId)
          setCloudTasks((prev) => prev.filter((task) => task.id !== taskId))
        } catch (error) {
          setSyncError(
            error instanceof Error ? error.message : 'Failed to delete task.',
          )
        } finally {
          inFlightKeysRef.current.delete(opKey)
        }
        return
      }

      setLocalTasks((prev) => prev.filter((task) => task.id !== taskId))
    },
    [isCloudMode, user, setLocalTasks],
  )

  const value = useMemo<TaskContextValue>(
    () => ({
      tasks,
      stats,
      isLoading: effectiveLoading,
      syncError: effectiveError,
      syncMode: isCloudMode ? 'cloud' : 'local',
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      refreshTasks,
      clearDemoTasks,
      clearAllTasks,
      restoreDemoTasks,
    }),
    [
      tasks,
      stats,
      effectiveLoading,
      effectiveError,
      isCloudMode,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      refreshTasks,
      clearDemoTasks,
      clearAllTasks,
      restoreDemoTasks,
    ],
  )

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>
}
