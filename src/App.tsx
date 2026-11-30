import { lazy, Suspense, useMemo, useState } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'
import { MigrationBanner } from './components/auth'
import {
  AIPlannerCard,
  DashboardHeader,
  HabitTracker,
  OverviewCards,
  ProductivityChart,
  TodaysTasks,
  UpcomingEvents,
} from './components/dashboard'
import { DashboardLayout } from './components/layout'
import { Button, Card } from './components/ui'
import { AuthProvider } from './context/AuthContext'
import { EventProvider } from './context/EventContext'
import { HabitProvider } from './context/HabitContext'
import { TaskProvider } from './context/TaskContext'
import { useAuth } from './hooks/useAuth'
import { useEvents } from './hooks/useEvents'
import { useHabits } from './hooks/useHabits'
import { useTasks } from './hooks/useTasks'
import type { NavSectionId, NotificationItem } from './types/dashboard'
import {
  calculateDailyTaskTrends,
  calculateWindowProductivityScore,
} from './utils/analyticsCalculations'
import {
  addDaysToDateKey,
  calculateCurrentStreak,
} from './utils/habitCalculations'
import { formatTime24To12, getTodayDateKey, isTaskOverdue } from './utils/taskUtils'

const AuthPage = lazy(() =>
  import('./components/auth/AuthPage').then((m) => ({ default: m.AuthPage })),
)
const TasksPage = lazy(() =>
  import('./components/tasks/TasksPage').then((m) => ({ default: m.TasksPage })),
)
const HabitsPage = lazy(() =>
  import('./components/habits/HabitsPage').then((m) => ({ default: m.HabitsPage })),
)
const CalendarPage = lazy(() =>
  import('./components/calendar/CalendarPage').then((m) => ({
    default: m.CalendarPage,
  })),
)
const AnalyticsPage = lazy(() =>
  import('./components/analytics/AnalyticsPage').then((m) => ({
    default: m.AnalyticsPage,
  })),
)
const AIPlannerPage = lazy(() =>
  import('./components/planner/AIPlannerPage').then((m) => ({
    default: m.AIPlannerPage,
  })),
)
const SettingsPage = lazy(() =>
  import('./components/settings/SettingsPage').then((m) => ({
    default: m.SettingsPage,
  })),
)

function WorkspaceLoadingSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading workspace">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-32 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-white/80"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-white/80" />
    </div>
  )
}

function LifeOSWorkspace({
  onOpenAuthSetup,
}: {
  onOpenAuthSetup: () => void
}) {
  const [activeNav, setActiveNav] = useState<NavSectionId>('dashboard')
  const { user, profile, isConfigured } = useAuth()
  const {
    tasks,
    stats,
    isLoading: tasksLoading,
    syncError: tasksError,
    toggleTask,
    refreshTasks,
  } = useTasks()
  const {
    habits,
    isLoading: habitsLoading,
    syncError: habitsError,
    toggleHabitDate,
    refreshHabits,
  } = useHabits()
  const {
    events,
    isLoading: eventsLoading,
    syncError: eventsError,
    refreshEvents,
  } = useEvents()

  const isCloudSynced = Boolean(isConfigured && user)
  const isWorkspaceLoading =
    isCloudSynced && (tasksLoading || habitsLoading || eventsLoading)
  const activeSyncError = tasksError ?? habitsError ?? eventsError

  const progressPercent =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0

  const dashboardProductivity = useMemo(() => {
    const todayKey = getTodayDateKey()
    const start7d = addDaysToDateKey(todayKey, -6)
    const dailyTrends = calculateDailyTaskTrends(tasks, todayKey)
    const weekly = calculateWindowProductivityScore(
      tasks,
      habits,
      start7d,
      todayKey,
    )
    return { dailyTrends, weeklyScore: weekly.score }
  }, [tasks, habits])

  const liveNotifications = useMemo<NotificationItem[]>(() => {
    const todayKey = getTodayDateKey()
    const items: NotificationItem[] = []

    if (stats.overdue > 0) {
      items.push({
        id: 'notif-overdue',
        title: `${stats.overdue} overdue task${stats.overdue === 1 ? '' : 's'} need attention`,
        timeAgo: 'Overdue',
      })
    }

    const highToday = tasks.find(
      (task) =>
        !task.completed &&
        task.dueDate === todayKey &&
        task.priority === 'high' &&
        !isTaskOverdue(task, todayKey),
    )
    if (highToday) {
      items.push({
        id: `notif-task-${highToday.id}`,
        title: `High priority due today: ${highToday.title}`,
        timeAgo: highToday.dueTime ? formatTime24To12(highToday.dueTime) : 'Today',
      })
    }

    const todayEvent = events.find((event) => event.date === todayKey)
    if (todayEvent) {
      items.push({
        id: `notif-event-${todayEvent.id}`,
        title: `Today on Calendar: ${todayEvent.title}`,
        timeAgo: todayEvent.startTime
          ? formatTime24To12(todayEvent.startTime)
          : 'All day',
      })
    }

    const topStreakHabit = habits
      .map((habit) => ({
        habit,
        streak: calculateCurrentStreak(habit.completedDates, todayKey),
      }))
      .sort((a, b) => b.streak - a.streak)[0]

    if (topStreakHabit && topStreakHabit.streak >= 3) {
      items.push({
        id: `notif-streak-${topStreakHabit.habit.id}`,
        title: `${topStreakHabit.streak}-day streak on "${topStreakHabit.habit.name}"`,
        timeAgo: 'Active streak',
      })
    }

    return items.slice(0, 4)
  }, [tasks, habits, events, stats.overdue])

  const handleRetrySync = () => {
    void Promise.all([refreshTasks(), refreshHabits(), refreshEvents()])
  }

  return (
    <DashboardLayout
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      isCloudSynced={isCloudSynced}
    >
      {({ openMobileMenu }) => (
        <>
          <DashboardHeader
            onOpenMobileMenu={openMobileMenu}
            completedCount={stats.completed}
            totalCount={stats.total}
            notifications={liveNotifications}
            userEmail={user?.email}
            userName={profile?.fullName}
            isCloudSynced={isCloudSynced}
            onOpenAccount={() => setActiveNav('settings')}
          />

          <MigrationBanner />

          {activeSyncError && (
            <div
              role="alert"
              className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
            >
              <span className="flex items-center gap-2 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Cloud sync issue: {activeSyncError}</span>
              </span>
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                onClick={handleRetrySync}
              >
                Retry Sync
              </Button>
            </div>
          )}

          {isWorkspaceLoading ? (
            <WorkspaceLoadingSkeleton />
          ) : activeNav === 'dashboard' ? (
            <main className="space-y-6">
              <OverviewCards
                totalTasks={stats.total}
                completedTasks={stats.completed}
                pendingTasks={stats.pending}
                progressPercent={progressPercent}
              />

              <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
                <div className="min-w-0 space-y-6 xl:col-span-7">
                  <TodaysTasks
                    tasks={tasks}
                    onToggleTask={(id) => void toggleTask(id)}
                    onViewAllTasks={() => setActiveNav('tasks')}
                  />
                  <ProductivityChart
                    dailyTrends={dashboardProductivity.dailyTrends}
                    weeklyScore={dashboardProductivity.weeklyScore}
                    onOpenAnalytics={() => setActiveNav('analytics')}
                  />
                </div>

                <div className="min-w-0 space-y-6 xl:col-span-5">
                  <HabitTracker
                    habits={habits}
                    onToggleHabit={(habitId) =>
                      void toggleHabitDate(habitId, getTodayDateKey())
                    }
                    onViewAllHabits={() => setActiveNav('habits')}
                  />
                  <UpcomingEvents
                    events={events}
                    onViewCalendar={() => setActiveNav('calendar')}
                  />
                  <AIPlannerCard
                    onOpenPlanner={() => setActiveNav('ai-planner')}
                  />
                </div>
              </div>
            </main>
          ) : (
            <Suspense fallback={<WorkspaceLoadingSkeleton />}>
              {activeNav === 'tasks' ? (
                <TasksPage />
              ) : activeNav === 'habits' ? (
                <HabitsPage />
              ) : activeNav === 'calendar' ? (
                <CalendarPage />
              ) : activeNav === 'analytics' ? (
                <AnalyticsPage />
              ) : activeNav === 'ai-planner' ? (
                <AIPlannerPage />
              ) : (
                <SettingsPage onOpenAuthSetup={onOpenAuthSetup} />
              )}
            </Suspense>
          )}
        </>
      )}
    </DashboardLayout>
  )
}

/**
 * Route-protection boundary:
 * - When Supabase is configured and the user is not signed in, blocks all app views behind AuthPage.
 * - When Supabase is not configured, keeps Local Mode functional without pretending the user is authenticated.
 */
function ProtectedLifeOSApp() {
  const { isConfigured, isLoading, user } = useAuth()
  const [showSetupGuide, setShowSetupGuide] = useState(false)

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <Card padding="lg" className="w-full max-w-sm text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-3 border-lavender border-t-purple" />
          <p className="text-sm font-semibold text-ink">
            Checking LifeOS session...
          </p>
        </Card>
      </div>
    )
  }

  if (isConfigured && !user) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
        <AuthPage />
      </Suspense>
    )
  }

  if (!isConfigured && showSetupGuide) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
        <AuthPage onContinueLocal={() => setShowSetupGuide(false)} />
      </Suspense>
    )
  }

  return <LifeOSWorkspace onOpenAuthSetup={() => setShowSetupGuide(true)} />
}

function App() {
  return (
    <AuthProvider>
      <TaskProvider>
        <HabitProvider>
          <EventProvider>
            <ProtectedLifeOSApp />
          </EventProvider>
        </HabitProvider>
      </TaskProvider>
    </AuthProvider>
  )
}

export default App
