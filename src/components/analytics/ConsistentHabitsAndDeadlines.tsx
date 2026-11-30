import { CalendarClock, Flame } from 'lucide-react'
import type {
  HabitConsistencySummary,
  UpcomingDeadlineItem,
} from '../../types/analytics'
import { formatShortDateLabel } from '../../utils/calendarUtils'
import { HABIT_CATEGORY_BADGE_MAP } from '../../utils/habitCalculations'
import { formatTime24To12 } from '../../utils/taskUtils'
import { Badge, Card, ProgressBar } from '../ui'

export interface ConsistentHabitsAndDeadlinesProps {
  consistentHabits: HabitConsistencySummary[]
  upcomingDeadlines: UpcomingDeadlineItem[]
}

/**
 * Displays ranked habit consistency and upcoming task/event deadlines.
 */
export function ConsistentHabitsAndDeadlines({
  consistentHabits,
  upcomingDeadlines,
}: ConsistentHabitsAndDeadlinesProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card
        title="Most Consistent Habits"
        description="Ranked by completion rate in the selected date range."
      >
        {consistentHabits.length === 0 ? (
          <p className="py-6 text-center text-sm text-[var(--text-muted)]">
            No active habits to rank yet.
          </p>
        ) : (
          <ul className="space-y-3" aria-label="Most consistent habits">
            {consistentHabits.map((habit) => (
              <li
                key={habit.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-white p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="truncate text-sm font-semibold text-ink">
                      {habit.name}
                    </span>
                    <Badge variant={HABIT_CATEGORY_BADGE_MAP[habit.category]} size="sm">
                      {habit.category}
                    </Badge>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9C441A] tabular-nums">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    {habit.currentStreak}d (best {habit.longestStreak}d)
                  </span>
                </div>

                <div className="mt-2.5">
                  <ProgressBar
                    value={habit.rate}
                    color={habit.rate >= 70 ? 'mint' : habit.rate >= 40 ? 'lavender' : 'peach'}
                    size="sm"
                    label={`${habit.checkInsInRange} check-ins`}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card
        title="Upcoming Deadlines"
        description="Pending tasks and scheduled events sorted chronologically."
        headerAction={
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-peach-soft)] text-[#EA580C]">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
          </span>
        }
      >
        {upcomingDeadlines.length === 0 ? (
          <p className="py-6 text-center text-sm text-[var(--text-muted)]">
            No upcoming tasks or deadlines on the schedule.
          </p>
        ) : (
          <ul className="space-y-2.5" aria-label="Upcoming deadlines">
            {upcomingDeadlines.map((item) => (
              <li
                key={`${item.kind}-${item.id}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-white px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{item.title}</p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)] tabular-nums">
                    {formatShortDateLabel(item.dateKey)}
                    {item.time ? ` · ${formatTime24To12(item.time)}` : ''} ·{' '}
                    {item.kind === 'task' ? 'Task' : 'Event'}
                  </p>
                </div>

                <Badge variant={item.accent} size="sm">
                  {item.badgeLabel}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
