import { ArrowRight, CalendarClock } from 'lucide-react'
import type { AccentTone } from '../../types/dashboard'
import type { CalendarEvent } from '../../types/event'
import {
  formatEventTimeRange,
  formatShortDateLabel,
} from '../../utils/calendarUtils'
import { cn } from '../../utils/cn'
import { getTodayDateKey } from '../../utils/taskUtils'
import { Badge, Button, Card } from '../ui'

const DOT_COLOR_MAP: Record<AccentTone, string> = {
  lavender: 'bg-lavender',
  mint: 'bg-[#10B981]',
  peach: 'bg-[#F97316]',
  blue: 'bg-[#3B82F6]',
}

export interface UpcomingEventsProps {
  events: CalendarEvent[]
  onViewCalendar?: () => void
}

/**
 * Compact Dashboard schedule card backed by live EventContext data.
 */
export function UpcomingEvents({
  events,
  onViewCalendar,
}: UpcomingEventsProps) {
  const todayKey = getTodayDateKey()
  const upcoming = [...events]
    .filter((event) => event.date >= todayKey)
    .sort((a, b) => {
      const dateDiff = a.date.localeCompare(b.date)
      if (dateDiff !== 0) return dateDiff
      return (a.startTime ?? '23:59').localeCompare(b.startTime ?? '23:59')
    })
    .slice(0, 4)

  return (
    <Card
      title="Upcoming Events"
      description="Deadlines and sessions on your radar."
      headerAction={
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-blue-soft)] text-[#2563EB]">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
          </span>
          {onViewCalendar && (
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              onClick={onViewCalendar}
            >
              Calendar
            </Button>
          )}
        </div>
      }
    >
      {upcoming.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface-subtle)]/40 px-4 py-6 text-center">
          <p className="text-sm font-medium text-ink">No upcoming events</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Open Calendar to schedule an upcoming event or deadline.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5" aria-label="Upcoming events and deadlines">
          {upcoming.map((event) => (
            <li
              key={event.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-white px-3.5 py-2.5 transition-colors hover:border-soft-blue/70 hover:bg-[var(--color-blue-soft)]/30"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={cn(
                    'h-2.5 w-2.5 shrink-0 rounded-full',
                    DOT_COLOR_MAP[event.accent],
                  )}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {event.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)] tabular-nums">
                    {formatShortDateLabel(event.date, todayKey)} ·{' '}
                    {formatEventTimeRange(event.startTime, event.endTime)}
                  </p>
                </div>
              </div>

              <Badge variant={event.accent} size="sm">
                {event.category}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
