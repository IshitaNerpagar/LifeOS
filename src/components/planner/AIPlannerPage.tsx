import { useMemo, useState } from 'react'
import {
  CalendarCheck,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useEvents } from '../../hooks/useEvents'
import { useHabits } from '../../hooks/useHabits'
import { useTasks } from '../../hooks/useTasks'
import {
  generateDailyPlan,
  isAiPlannerEndpointConfigured,
} from '../../services/aiPlannerService'
import type { DailyPlanResult, PlannedTimeBlock } from '../../types/planner'
import { formatEventTimeRange } from '../../utils/calendarUtils'
import { cn } from '../../utils/cn'
import { generateFallbackDailyPlan } from '../../utils/dailyPlanner'
import {
  formatTime24To12,
  getTodayDateKey,
  PRIORITY_BADGE_MAP,
} from '../../utils/taskUtils'
import { Badge, Button, Card } from '../ui'

const AVAILABILITY_OPTIONS = [
  { minutes: 120, label: '2 hours' },
  { minutes: 240, label: '4 hours' },
  { minutes: 360, label: '6 hours' },
  { minutes: 480, label: '8 hours' },
]

const START_TIME_OPTIONS = ['08:00', '09:00', '10:00', '13:00', '15:00']

/**
 * Interactive AI Daily Planner page with time-blocked schedules, availability controls,
 * calendar overlap avoidance, and rule-based fallback planning.
 */
export function AIPlannerPage() {
  const { profile } = useAuth()
  const { tasks, toggleTask } = useTasks()
  const { habits, toggleHabitDate } = useHabits()
  const { events, addEvent } = useEvents()

  const todayKey = getTodayDateKey()
  const [startTime, setStartTime] = useState('09:00')
  const [availableMinutes, setAvailableMinutes] = useState(
    profile?.dailyAvailableMinutes ?? 240,
  )
  const [includeHabits, setIncludeHabits] = useState(true)
  const [shuffleSeed, setShuffleSeed] = useState(0)
  const [isGenerating, setIsGenerating] = useState(false)
  const [customPlan, setCustomPlan] = useState<DailyPlanResult | null>(null)
  const [addedToCalendarIds, setAddedToCalendarIds] = useState<Set<string>>(
    new Set(),
  )
  const [feedback, setFeedback] = useState<string | null>(null)

  const plan = useMemo(() => {
    const base =
      customPlan ??
      generateFallbackDailyPlan(tasks, habits, events, {
        targetDate: todayKey,
        startTime,
        availableMinutes,
        includeHabits,
        shuffleSeed,
      })

    // Sync live completion state with TaskContext and HabitContext
    const taskMap = new Map(tasks.map((t) => [t.id, t.completed]))
    const habitMap = new Map(
      habits.map((h) => [h.id, h.completedDates.includes(todayKey)]),
    )

    return {
      ...base,
      blocks: base.blocks.map((block) => ({
        ...block,
        completed:
          block.kind === 'task'
            ? (taskMap.get(block.sourceId) ?? block.completed)
            : (habitMap.get(block.sourceId) ?? block.completed),
      })),
    }
  }, [
    customPlan,
    tasks,
    habits,
    events,
    todayKey,
    startTime,
    availableMinutes,
    includeHabits,
    shuffleSeed,
  ])

  const todayEvents = useMemo(
    () =>
      [...events]
        .filter((e) => e.date === todayKey)
        .sort((a, b) => (a.startTime ?? '23:59').localeCompare(b.startTime ?? '23:59')),
    [events, todayKey],
  )

  const handleGenerate = async (incrementSeed: boolean) => {
    const nextSeed = incrementSeed ? shuffleSeed + 1 : shuffleSeed
    if (incrementSeed) setShuffleSeed(nextSeed)

    setIsGenerating(true)
    setFeedback(null)
    try {
      const result = await generateDailyPlan(tasks, habits, events, {
        targetDate: todayKey,
        startTime,
        availableMinutes,
        includeHabits,
        shuffleSeed: nextSeed,
      })
      setCustomPlan(result)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleToggleBlockComplete = async (block: PlannedTimeBlock) => {
    if (block.kind === 'task') {
      await toggleTask(block.sourceId)
    } else {
      await toggleHabitDate(block.sourceId, todayKey)
    }
  }

  const handleAddBlockToCalendar = async (block: PlannedTimeBlock) => {
    const alreadyExists =
      addedToCalendarIds.has(block.id) ||
      events.some(
        (event) =>
          event.date === todayKey &&
          event.title === block.title &&
          event.startTime === block.startTime,
      )
    if (alreadyExists) return
    const created = await addEvent({
      title: block.title,
      description: `Scheduled from LifeOS Daily Planner (${block.reason})`,
      date: todayKey,
      startTime: block.startTime,
      endTime: block.endTime,
      category:
        block.category === 'Study' ||
        block.category === 'Work' ||
        block.category === 'Health' ||
        block.category === 'Personal'
          ? block.category
          : 'Other',
      accent: block.kind === 'habit' ? 'mint' : 'lavender',
    })
    if (created) {
      setAddedToCalendarIds((prev) => new Set(prev).add(block.id))
      setFeedback(`Added "${block.title}" (${formatTime24To12(block.startTime)}) to Calendar.`)
    }
  }

  return (
    <main className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge
              variant={plan.source === 'ai' ? 'purple' : 'lavender'}
              size="sm"
              dot
            >
              {plan.source === 'ai' ? 'AI Generated Plan' : 'Smart Fallback Planner'}
            </Badge>
            {!isAiPlannerEndpointConfigured && (
              <Badge variant="neutral" size="sm">
                No AI API key configured · $0 rule-based mode
              </Badge>
            )}
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-ink">
            AI Daily Planner
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Organizes your real pending tasks and habits into focus blocks while avoiding your scheduled calendar events.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            leftIcon={<RefreshCw className="h-4 w-4" />}
            disabled={isGenerating}
            onClick={() => void handleGenerate(true)}
          >
            Regenerate Plan
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Sparkles className="h-4 w-4" />}
            disabled={isGenerating}
            onClick={() => void handleGenerate(false)}
          >
            {isGenerating ? 'Generating...' : 'Generate Daily Plan'}
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-mint/70 bg-[var(--color-mint-soft)] px-4 py-3 text-sm font-medium text-[#0E6B4B]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Availability Controls */}
      <Card
        title="Daily Availability"
        description="Adjust when your focus window starts and how much time you have today."
        headerAction={
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-lavender-soft)] text-purple">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </span>
        }
      >
        <div className="grid gap-5 md:grid-cols-3 md:items-end">
          <div>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Start Time
            </span>
            <div className="flex flex-wrap gap-1.5">
              {START_TIME_OPTIONS.map((time) => (
                <button
                  key={time}
                  type="button"
                  aria-pressed={startTime === time}
                  onClick={() => {
                    setStartTime(time)
                    setCustomPlan(null)
                  }}
                  className={cn(
                    'rounded-xl border px-3 py-1.5 text-xs font-semibold tabular-nums transition cursor-pointer',
                    startTime === time
                      ? 'border-purple bg-[var(--color-purple-soft)] text-[#5B3FD9]'
                      : 'border-[var(--border-default)] bg-white text-[var(--text-secondary)] hover:border-lavender',
                  )}
                >
                  {formatTime24To12(time)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Available Time Budget
            </span>
            <div className="flex flex-wrap gap-1.5">
              {AVAILABILITY_OPTIONS.map((opt) => (
                <button
                  key={opt.minutes}
                  type="button"
                  aria-pressed={availableMinutes === opt.minutes}
                  onClick={() => {
                    setAvailableMinutes(opt.minutes)
                    setCustomPlan(null)
                  }}
                  className={cn(
                    'rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                    availableMinutes === opt.minutes
                      ? 'border-purple bg-[var(--color-purple-soft)] text-[#5B3FD9]'
                      : 'border-[var(--border-default)] bg-white text-[var(--text-secondary)] hover:border-lavender',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 px-3.5 py-2.5">
            <span className="text-xs font-semibold text-ink">
              Include incomplete habits
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={includeHabits}
              onClick={() => {
                setIncludeHabits((prev) => !prev)
                setCustomPlan(null)
              }}
              className={cn(
                'relative h-6 w-11 rounded-full transition-colors cursor-pointer',
                includeHabits ? 'bg-purple' : 'bg-[var(--border-default)]',
              )}
            >
              <span
                className={cn(
                  'block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow-xs transition-transform',
                  includeHabits ? 'translate-x-5.5' : 'translate-x-0.5',
                )}
              />
            </button>
          </div>
        </div>
      </Card>

      {/* Plan Summary & Schedule */}
      <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
        <div className="min-w-0 xl:col-span-8">
          <Card
            title="Suggested Time Blocks"
            description={plan.note}
            headerAction={
              <Badge variant="mint" size="sm">
                {plan.totalPlannedMinutes} min planned
              </Badge>
            }
          >
            {plan.blocks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface-subtle)]/40 px-4 py-8 text-center">
                <p className="text-sm font-semibold text-ink">
                  You&apos;re caught up!
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  No unscheduled pending tasks or habits remain for this time window.
                </p>
              </div>
            ) : (
              <ul className="space-y-3" aria-label="Suggested daily time blocks">
                {plan.blocks.map((block) => {
                  const isAdded =
                    addedToCalendarIds.has(block.id) ||
                    events.some(
                      (event) =>
                        event.date === todayKey &&
                        event.title === block.title &&
                        event.startTime === block.startTime,
                    )
                  const priorityInfo = block.priority
                    ? PRIORITY_BADGE_MAP[block.priority]
                    : null

                  return (
                    <li
                      key={block.id}
                      className={cn(
                        'rounded-2xl border p-4 transition-all',
                        block.completed
                          ? 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/55'
                          : 'border-[var(--border-subtle)] bg-white hover:border-lavender/70',
                      )}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={block.completed}
                            aria-label={`Mark "${block.title}" as ${block.completed ? 'pending' : 'completed'}`}
                            onClick={() => void handleToggleBlockComplete(block)}
                            className={cn(
                              'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition cursor-pointer',
                              block.completed
                                ? 'border-[#10B981] bg-mint text-[#065F46]'
                                : 'border-[var(--border-default)] bg-white hover:border-purple',
                            )}
                          >
                            {block.completed && (
                              <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                            )}
                          </button>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-lavender-soft)] px-2 py-0.5 text-xs font-semibold text-[#5B3FD9] tabular-nums">
                                <Clock className="h-3 w-3" aria-hidden="true" />
                                {formatTime24To12(block.startTime)} –{' '}
                                {formatTime24To12(block.endTime)}
                              </span>
                              <Badge variant="neutral" size="sm">
                                {block.durationMinutes} min
                              </Badge>
                              {priorityInfo && (
                                <Badge variant={priorityInfo.variant} size="sm">
                                  {priorityInfo.label}
                                </Badge>
                              )}
                              <Badge
                                variant={block.kind === 'habit' ? 'mint' : 'blue'}
                                size="sm"
                              >
                                {block.kind === 'habit' ? 'Habit' : block.category}
                              </Badge>
                            </div>

                            <p
                              className={cn(
                                'mt-2 text-sm font-semibold',
                                block.completed
                                  ? 'text-[var(--text-muted)] line-through'
                                  : 'text-ink',
                              )}
                            >
                              {block.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                              {block.reason}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 pl-8 sm:pl-0">
                          <Button
                            size="sm"
                            variant={isAdded ? 'secondary' : 'ghost'}
                            disabled={isAdded}
                            leftIcon={
                              isAdded ? (
                                <CalendarCheck className="h-3.5 w-3.5 text-[#10B981]" />
                              ) : (
                                <CalendarPlus className="h-3.5 w-3.5" />
                              )
                            }
                            onClick={() => void handleAddBlockToCalendar(block)}
                          >
                            {isAdded ? 'On Calendar' : 'Add to Calendar'}
                          </Button>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}

            {plan.unscheduledCount > 0 && (
              <p className="mt-4 text-xs text-[var(--text-muted)]">
                {plan.unscheduledCount} additional lower-priority item
                {plan.unscheduledCount === 1 ? '' : 's'} left unscheduled to keep your{' '}
                {Math.round(availableMinutes / 60)}h budget realistic.
              </p>
            )}
          </Card>
        </div>

        {/* Today's Existing Calendar Events (Blocked Slots) */}
        <div className="min-w-0 xl:col-span-4">
          <Card
            accent="blue"
            title="Existing Events Today"
            description="Protected time blocks avoided by the planner."
          >
            {todayEvents.length === 0 ? (
              <p className="py-4 text-xs text-[var(--text-secondary)]">
                No calendar events scheduled today — your entire focus window is open.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {todayEvents.map((event) => (
                  <li
                    key={event.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-white p-3"
                  >
                    <p className="text-sm font-semibold text-ink">{event.title}</p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)] tabular-nums">
                      {formatEventTimeRange(event.startTime, event.endTime)}
                      {event.location ? ` · ${event.location}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </main>
  )
}
