export type { TaskPriority } from './task'

export type NavSectionId =
  | 'dashboard'
  | 'tasks'
  | 'habits'
  | 'calendar'
  | 'analytics'
  | 'ai-planner'
  | 'settings'

export type AccentTone = 'lavender' | 'mint' | 'peach' | 'blue'

export interface NotificationItem {
  id: string
  title: string
  timeAgo: string
}
