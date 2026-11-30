import { AlertTriangle, Flame, Lightbulb, Sparkles, TrendingUp } from 'lucide-react'
import type { AnalyticsInsight } from '../../types/analytics'
import { Badge, Card } from '../ui'

const TONE_ICON_MAP = {
  lavender: Sparkles,
  mint: Flame,
  peach: AlertTriangle,
  blue: TrendingUp,
} as const

export interface InsightsPanelProps {
  insights: AnalyticsInsight[]
}

/**
 * Rule-based "Your Insights" panel derived strictly from real LifeOS task and habit records.
 */
export function InsightsPanel({ insights }: InsightsPanelProps) {
  return (
    <Card
      title="Your Insights"
      description="Automatic observations generated directly from your tasks, habits, and deadlines."
      headerAction={
        <Badge variant="purple" size="sm">
          Rule-based
        </Badge>
      }
    >
      {insights.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface-subtle)]/40 px-4 py-8 text-center">
          <Lightbulb className="h-6 w-6 text-purple" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-ink">
            Not enough data for insights yet
          </p>
          <p className="mt-1 max-w-md text-xs text-[var(--text-muted)]">
            Complete a few tasks or check in on your habits to unlock personalized productivity observations.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {insights.map((insight) => {
            const Icon = TONE_ICON_MAP[insight.tone]
            return (
              <div
                key={insight.id}
                className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/45 p-3.5"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-purple shadow-2xs">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-ink">{insight.title}</p>
                    <Badge variant={insight.tone} size="sm">
                      Observed
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {insight.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}
