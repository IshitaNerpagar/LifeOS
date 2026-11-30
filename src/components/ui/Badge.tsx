import type { HTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

export type BadgeVariant =
  | 'lavender'
  | 'purple'
  | 'mint'
  | 'peach'
  | 'blue'
  | 'neutral'

export type BadgeSize = 'sm' | 'md'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Pastel color style */
  variant?: BadgeVariant
  /** Pill size */
  size?: BadgeSize
  /** Shows a small status dot before the label */
  dot?: boolean
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  lavender: 'bg-[var(--color-lavender-soft)] text-[#5B3FD9] border-lavender/40',
  purple: 'bg-[var(--color-purple-soft)] text-[#6236D6] border-purple/35',
  mint: 'bg-[var(--color-mint-soft)] text-[#0E6B4B] border-mint/60',
  peach: 'bg-[var(--color-peach-soft)] text-[#9C441A] border-peach/65',
  blue: 'bg-[var(--color-blue-soft)] text-[#1D569E] border-soft-blue/60',
  neutral: 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border-[var(--border-default)]',
}

const DOT_CLASSES: Record<BadgeVariant, string> = {
  lavender: 'bg-lavender',
  purple: 'bg-purple',
  mint: 'bg-[#10B981]',
  peach: 'bg-[#F97316]',
  blue: 'bg-[#3B82F6]',
  neutral: 'bg-[var(--text-muted)]',
}

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: 'px-2.5 py-0.5 text-xs',
  md: 'px-3 py-1 text-xs',
}

/**
 * Compact pastel pill label for priorities, categories, and statuses.
 */
export function Badge({
  variant = 'lavender',
  size = 'md',
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium leading-none whitespace-nowrap',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn('h-1.5 w-1.5 rounded-full shrink-0', DOT_CLASSES[variant])}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </span>
  )
}
