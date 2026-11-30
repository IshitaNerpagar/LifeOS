import { useId } from 'react'
import { cn } from '../../utils/cn'

export type ProgressBarColor = 'purple' | 'lavender' | 'mint' | 'peach' | 'blue'
export type ProgressBarSize = 'sm' | 'md' | 'lg'

export interface ProgressBarProps {
  /** Current progress value */
  value: number
  /** Maximum value (defaults to 100) */
  max?: number
  /** Accent color of the filled bar */
  color?: ProgressBarColor
  /** Track height preset */
  size?: ProgressBarSize
  /** Visible and accessible label describing the progress metric */
  label?: string
  /** Show the percentage number beside the label */
  showValue?: boolean
  /** Accessible fallback label when no visible label is rendered */
  ariaLabel?: string
  className?: string
}

const FILL_CLASSES: Record<ProgressBarColor, string> = {
  purple: 'bg-purple',
  lavender: 'bg-lavender',
  mint: 'bg-mint',
  peach: 'bg-peach',
  blue: 'bg-soft-blue',
}

const TRACK_SIZE_CLASSES: Record<ProgressBarSize, string> = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-3.5',
}

/**
 * Smooth, accessible progress indicator for tasks, habits, and goals.
 */
export function ProgressBar({
  value,
  max = 100,
  color = 'purple',
  size = 'md',
  label,
  showValue = true,
  ariaLabel,
  className,
}: ProgressBarProps) {
  const labelId = useId()
  const safeMax = max > 0 ? max : 100
  const clampedValue = Math.min(Math.max(value, 0), safeMax)
  const percentage = Math.round((clampedValue / safeMax) * 100)

  return (
    <div className={cn('w-full', className)}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
          {label ? (
            <span id={labelId} className="font-medium text-ink">
              {label}
            </span>
          ) : (
            <span className="sr-only" id={labelId}>
              {ariaLabel ?? 'Progress'}
            </span>
          )}
          {showValue && (
            <span className="text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
              {percentage}%
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-labelledby={label ? labelId : undefined}
        aria-label={!label ? (ariaLabel ?? 'Progress') : undefined}
        className={cn(
          'w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]',
          TRACK_SIZE_CLASSES[size],
        )}
      >
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500 ease-out',
            FILL_CLASSES[color],
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
