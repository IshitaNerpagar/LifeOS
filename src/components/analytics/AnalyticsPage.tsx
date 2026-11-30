import { useMemo, useState } from 'react'
import { useEvents } from '../../hooks/useEvents'
import { useHabits } from '../../hooks/useHabits'
import { useTasks } from '../../hooks/useTasks'
import type { AnalyticsDateRange } from '../../types/analytics'
import { computeAnalyticsSummary } from '../../utils/analyticsCalculations'
import { cn } from '../../utils/cn'
import { AnalyticsCharts } from './AnalyticsCharts'
import { AnalyticsOverviewCards } from './AnalyticsOverviewCards'
import { ConsistentHabitsAndDeadlines } from './ConsistentHabitsAndDeadlines'
import { InsightsPanel } from './InsightsPanel'

const DATE_RANGE_OPTIONS: Array<{ id: AnalyticsDateRange; label: string }> = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
  { id: 'all', label: 'All time' },
]

/**
 * Full Analytics & Productivity Insights page driven by live Task, Habit, and Event data.
 */
export function AnalyticsPage() {
  const { tasks } = useTasks()
  const { habits } = useHabits()
  const { events } = useEvents()

  const [dateRange, setDateRange] = useState<AnalyticsDateRange>('30d')

  const activeRangeLabel =
    DATE_RANGE_OPTIONS.find((option) => option.id === dateRange)?.label ??
    'Last 30 days'

  const summary = useMemo(
    () => computeAnalyticsSummary(tasks, habits, events, dateRange),
    [tasks, habits, events, dateRange],
  )

  return (
    <main className="space-y-6">
      {/* Header & Date Filter Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-ink">
            Analytics &amp; Insights
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Real-time metrics, completion trends, and rule-based insights from your LifeOS activity.
          </p>
        </div>

        <div
          role="group"
          aria-label="Analytics date range filter"
          className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-white p-1.5 shadow-[var(--shadow-sm)]"
        >
          {DATE_RANGE_OPTIONS.map((option) => {
            const isActive = dateRange === option.id
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setDateRange(option.id)}
                className={cn(
                  'rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                  isActive
                    ? 'bg-purple text-white shadow-2xs'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--color-lavender-soft)]/60 hover:text-ink',
                )}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* KPI Summary Cards */}
      <AnalyticsOverviewCards summary={summary} />

      {/* Recharts Visualizations */}
      <AnalyticsCharts summary={summary} rangeLabel={activeRangeLabel} />

      {/* Rule-Based Insights */}
      <InsightsPanel insights={summary.insights} />

      {/* Ranked Habits & Upcoming Deadlines */}
      <ConsistentHabitsAndDeadlines
        consistentHabits={summary.consistentHabits}
        upcomingDeadlines={summary.upcomingDeadlines}
      />
    </main>
  )
}
