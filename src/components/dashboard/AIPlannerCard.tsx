import { ArrowRight, Sparkles } from 'lucide-react'
import { isAiPlannerEndpointConfigured } from '../../services/aiPlannerService'
import { Badge, Button, Card } from '../ui'

export interface AIPlannerCardProps {
  onOpenPlanner?: () => void
}

/**
 * Dashboard shortcut card opening the interactive LifeOS AI Daily Planner.
 */
export function AIPlannerCard({ onOpenPlanner }: AIPlannerCardProps) {
  return (
    <Card
      accent="lavender"
      padding="md"
      headerAction={
        <Badge variant="purple" size="sm">
          {isAiPlannerEndpointConfigured ? 'AI Ready' : 'Smart Fallback'}
        </Badge>
      }
      title="AI Daily Planner"
      description="Smart time-blocking around your events and deadlines."
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-purple shadow-2xs">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          Generate a non-overlapping schedule from your pending tasks, priorities, habits, and daily availability.
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Sparkles className="h-3.5 w-3.5" />}
          rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
          onClick={onOpenPlanner}
        >
          Open AI Planner
        </Button>
      </div>
    </Card>
  )
}
