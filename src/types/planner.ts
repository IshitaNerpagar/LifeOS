import type { TaskCategory, TaskPriority } from './task'
import type { HabitCategory } from './habit'

export type PlannerSource = 'ai' | 'fallback'

export interface PlannedTimeBlock {
  id: string
  kind: 'task' | 'habit'
  sourceId: string
  title: string
  startTime: string
  endTime: string
  durationMinutes: number
  priority?: TaskPriority
  category: TaskCategory | HabitCategory
  dueDate?: string
  reason: string
  completed: boolean
}

export interface DailyPlanInput {
  targetDate: string
  startTime: string
  availableMinutes: number
  includeHabits: boolean
  shuffleSeed: number
}

export interface DailyPlanResult {
  source: PlannerSource
  targetDate: string
  blocks: PlannedTimeBlock[]
  totalPlannedMinutes: number
  unscheduledCount: number
  existingEventsCount: number
  note: string
}
