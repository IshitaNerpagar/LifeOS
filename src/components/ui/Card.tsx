import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../utils/cn'

export type CardAccent = 'default' | 'lavender' | 'mint' | 'peach' | 'blue'
export type CardPadding = 'sm' | 'md' | 'lg'

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Optional heading shown at the top of the card */
  title?: string
  /** Optional helper text shown beneath the title */
  description?: string
  /** Optional slot on the top-right (e.g., a badge or action button) */
  headerAction?: ReactNode
  /** Subtle pastel surface/border tint */
  accent?: CardAccent
  /** Inner spacing preset */
  padding?: CardPadding
  /** Adds a gentle lift on hover */
  interactive?: boolean
}

const ACCENT_CLASSES: Record<CardAccent, string> = {
  default: 'bg-[var(--bg-surface)] border-[var(--border-subtle)]',
  lavender: 'bg-[var(--color-lavender-soft)]/70 border-lavender/35',
  mint: 'bg-[var(--color-mint-soft)]/80 border-mint/50',
  peach: 'bg-[var(--color-peach-soft)]/85 border-peach/55',
  blue: 'bg-[var(--color-blue-soft)]/80 border-soft-blue/50',
}

const PADDING_CLASSES: Record<CardPadding, string> = {
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-7',
}

/**
 * Rounded content container with subtle elevation and optional header.
 */
export function Card({
  title,
  description,
  headerAction,
  accent = 'default',
  padding = 'md',
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  const hasHeader = Boolean(title || description || headerAction)

  return (
    <section
      className={cn(
        'min-w-0 rounded-2xl border transition-all duration-200',
        'shadow-[var(--shadow-card)]',
        interactive && 'hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)]',
        ACCENT_CLASSES[accent],
        PADDING_CLASSES[padding],
        className,
      )}
      {...props}
    >
      {hasHeader && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            {title && (
              <h2 className="text-base font-semibold leading-snug text-ink">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {description}
              </p>
            )}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </header>
      )}
      <div>{children}</div>
    </section>
  )
}
