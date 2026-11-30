import type { HabitCategory } from './habit'

export type AnalyticsDateRange = '7d' | '30d' | '90d' | 'all'

export interface DailyTaskTrendPoint {
  dateKey: string
  label: string
  completed: number
  pending: number
  totalDue: number
}

export interface WeeklyScorePoint {
  weekLabel: string
  rangeLabel: string
  score: number
  tasksCompleted: number
  habitCheckIns: number
}

export interface HabitTrendPoint {
  label: string
  completionRate: number
  checkIns: number
}

export interface PriorityDistributionPoint {
  priority: string
  count: number
  fill: string
}

export interface TaskStatusSplitPoint {
  name: string
  value: number
  fill: string
}

export interface HabitConsistencySummary {
  id: string
  name: string
  category: HabitCategory
  rate: number
  checkInsInRange: number
  currentStreak: number
  longestStreak: number
}

export interface UpcomingDeadlineItem {
  id: string
  title: string
  dateKey: string
  time?: string
  kind: 'task' | 'event'
  badgeLabel: string
  accent: 'peach' | 'lavender' | 'blue' | 'mint'
}

export interface AnalyticsInsight {
  id: string
  title: string
  description: string
  tone: 'lavender' | 'mint' | 'peach' | 'blue'
}

export interface AnalyticsSummary {
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  overdueTasks: number
  taskCompletionRate: number
  habitCompletionRate: number
  bestCurrentStreak: number
  bestLongestStreak: number
  weeklyProductivityScore: number
  dailyTaskTrends: DailyTaskTrendPoint[]
  weeklyProductivitySeries: WeeklyScorePoint[]
  habitTrendSeries: HabitTrendPoint[]
  priorityDistribution: PriorityDistributionPoint[]
  taskStatusSplit: TaskStatusSplitPoint[]
  consistentHabits: HabitConsistencySummary[]
  upcomingDeadlines: UpcomingDeadlineItem[]
  insights: AnalyticsInsight[]
}
