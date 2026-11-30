import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AnalyticsSummary } from '../../types/analytics'
import { Badge, Card } from '../ui'

const TOOLTIP_STYLE = {
  borderRadius: '12px',
  border: '1px solid #ECE8F6',
  boxShadow: '0 8px 24px -6px rgba(139, 92, 246, 0.14)',
  fontSize: '12px',
}

function ChartEmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface-subtle)]/40 px-4 text-center">
      <p className="max-w-xs text-sm text-[var(--text-muted)]">{message}</p>
    </div>
  )
}

export interface AnalyticsChartsProps {
  summary: AnalyticsSummary
  rangeLabel: string
}

/**
 * Collection of five responsive Recharts visualizations backed by live LifeOS data.
 */
export function AnalyticsCharts({ summary, rangeLabel }: AnalyticsChartsProps) {
  const hasAny7DayTasks = summary.dailyTaskTrends.some((d) => d.totalDue > 0)
  const hasWeeklyActivity = summary.weeklyProductivitySeries.some(
    (w) => w.tasksCompleted > 0 || w.habitCheckIns > 0,
  )
  const hasHabitTrends = summary.habitTrendSeries.length > 0
  const hasTasksInRange = summary.totalTasks > 0

  return (
    <div className="space-y-6">
      {/* Row 1: Daily Task Trends & 4-Week Productivity Score */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Tasks Completed (Last 7 Days)"
          description="Daily completed vs. pending tasks due across the past week."
          headerAction={
            <Badge variant="mint" size="sm">
              7-day trend
            </Badge>
          }
        >
          {!hasAny7DayTasks ? (
            <ChartEmptyState message="No tasks due in the last 7 days. Add or schedule tasks to track daily completion trends." />
          ) : (
            <div className="h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={summary.dailyTaskTrends}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECE8F6" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#5B5675', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#86809E', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="completed"
                    name="Completed"
                    stackId="tasks"
                    fill="#6EE7B7"
                    radius={[0, 0, 4, 4]}
                  />
                  <Bar
                    dataKey="pending"
                    name="Pending"
                    stackId="tasks"
                    fill="#A78BFA"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          title="Weekly Productivity (Last 4 Weeks)"
          description="Combined weekly score (0–100) from task completion and habit consistency."
          headerAction={
            <Badge variant="purple" size="sm">
              4-week score
            </Badge>
          }
        >
          {!hasWeeklyActivity ? (
            <ChartEmptyState message="Complete tasks or log habit check-ins to populate your 4-week productivity score." />
          ) : (
            <div className="h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={summary.weeklyProductivitySeries}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="lifeosPurpleFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.04} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECE8F6" vertical={false} />
                  <XAxis
                    dataKey="weekLabel"
                    tick={{ fill: '#5B5675', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: '#86809E', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="score"
                    name="Productivity Score"
                    stroke="#8B5CF6"
                    strokeWidth={2.5}
                    fill="url(#lifeosPurpleFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Row 2: Habit Completion Trends */}
      <Card
        title="Habit Completion Trend"
        description={`Percentage of active habits completed over ${rangeLabel.toLowerCase()}.`}
        headerAction={
          <Badge variant="mint" size="sm">
            {rangeLabel}
          </Badge>
        }
      >
        {!hasHabitTrends ? (
          <ChartEmptyState message="No active habits yet. Create a habit to see your completion curve over time." />
        ) : (
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={summary.habitTrendSeries}
                margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="lifeosMintFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#6EE7B7" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECE8F6" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#5B5675', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#86809E', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="completionRate"
                  name="Habit Completion %"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fill="url(#lifeosMintFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Row 3: Priority Distribution & Completed vs Pending */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Tasks by Priority"
          description={`Priority breakdown across ${rangeLabel.toLowerCase()}.`}
          headerAction={
            <Badge variant="peach" size="sm">
              Priorities
            </Badge>
          }
        >
          {!hasTasksInRange ? (
            <ChartEmptyState message="No tasks in this timeframe to break down by priority." />
          ) : (
            <div className="h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={summary.priorityDistribution}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECE8F6" vertical={false} />
                  <XAxis
                    dataKey="priority"
                    tick={{ fill: '#5B5675', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#86809E', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="count" name="Tasks" radius={[8, 8, 0, 0]} maxBarSize={64}>
                    {summary.priorityDistribution.map((entry) => (
                      <Cell key={entry.priority} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          title="Completed vs. Pending Tasks"
          description={`Task status split across ${rangeLabel.toLowerCase()}.`}
          headerAction={
            <Badge variant="blue" size="sm">
              {summary.taskCompletionRate}% done
            </Badge>
          }
        >
          {!hasTasksInRange ? (
            <ChartEmptyState message="No tasks found in this timeframe." />
          ) : (
            <div className="h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.taskStatusSplit}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={86}
                    paddingAngle={4}
                  >
                    {summary.taskStatusSplit.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
