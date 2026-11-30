import { ArrowRight, BarChart3 } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { DailyTaskTrendPoint } from '../../types/analytics'
import { Badge, Button, Card } from '../ui'

export interface ProductivityChartProps {
  dailyTrends: DailyTaskTrendPoint[]
  weeklyScore: number
  onOpenAnalytics?: () => void
}

/**
 * Compact Dashboard productivity summary powered by live task & habit calculations and Recharts.
 */
export function ProductivityChart({
  dailyTrends,
  weeklyScore,
  onOpenAnalytics,
}: ProductivityChartProps) {
  const totalCompleted7d = dailyTrends.reduce(
    (sum, point) => sum + point.completed,
    0,
  )
  const hasAnyTasks = dailyTrends.some((point) => point.totalDue > 0)

  return (
    <Card
      title="Productivity Overview"
      description={`${totalCompleted7d} task${totalCompleted7d === 1 ? '' : 's'} completed in the last 7 days.`}
      headerAction={
        <div className="flex items-center gap-2">
          <Badge variant="lavender" size="sm">
            Score: {weeklyScore}/100
          </Badge>
          {onOpenAnalytics && (
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              onClick={onOpenAnalytics}
            >
              Analytics
            </Button>
          )}
        </div>
      }
    >
      <div className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-surface-subtle)]/75 px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <span className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-purple" aria-hidden="true" />
          <span>Live 7-day completed vs. pending tasks</span>
        </span>
        <span className="font-semibold text-ink tabular-nums">
          {weeklyScore}% weekly score
        </span>
      </div>

      {!hasAnyTasks ? (
        <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface-subtle)]/40 px-4 text-center">
          <p className="text-xs text-[var(--text-muted)]">
            No tasks due in the last 7 days yet. Add tasks to see your live weekly chart.
          </p>
        </div>
      ) : (
        <div className="h-48 w-full min-w-0 rounded-xl border border-[var(--border-subtle)] bg-white px-2 pt-3 pb-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={dailyTrends}
              margin={{ top: 4, right: 8, left: -24, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#ECE8F6" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#5B5675', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: '#86809E', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #ECE8F6',
                  fontSize: '12px',
                }}
              />
              <Bar
                dataKey="completed"
                name="Completed"
                stackId="a"
                fill="#8B5CF6"
                radius={[0, 0, 4, 4]}
              />
              <Bar
                dataKey="pending"
                name="Pending"
                stackId="a"
                fill="#DDD6FE"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}
