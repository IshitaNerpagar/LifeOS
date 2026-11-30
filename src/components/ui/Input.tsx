import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'
import { cn } from '../../utils/cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Visible field label */
  label?: string
  /** Optional helper text shown when there is no error */
  hint?: string
  /** Validation error message */
  error?: string
  /** Optional leading icon inside the input */
  leftIcon?: ReactNode
}

/**
 * Accessible text input with focus ring, hint, and error feedback.
 */
export function Input({
  label,
  hint,
  error,
  leftIcon,
  id,
  className,
  disabled,
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  const hasError = Boolean(error)

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          {label}
        </label>
      )}

      <div className="relative">
        {leftIcon && (
          <span
            className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[var(--text-muted)]"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}

        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={hasError}
          aria-describedby={hasError || hint ? messageId : undefined}
          className={cn(
            'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink transition-all duration-150',
            'placeholder:text-[var(--text-muted)]',
            'focus:outline-none focus:ring-3',
            'disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-subtle)] disabled:opacity-65',
            Boolean(leftIcon) && 'pl-10',
            hasError
              ? 'border-[#E11D48]/60 focus:border-[#E11D48] focus:ring-[#E11D48]/15'
              : 'border-[var(--border-default)] hover:border-lavender focus:border-purple focus:ring-purple/15',
            className,
          )}
          {...props}
        />
      </div>

      {hasError ? (
        <p
          id={messageId}
          role="alert"
          className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#BE123C]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={messageId} className="mt-1.5 text-xs text-[var(--text-muted)]">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
