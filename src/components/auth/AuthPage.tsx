import { useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Mail,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getSupabaseConfigHelp } from '../../lib/supabase'
import { Badge, Button, Card, Input } from '../ui'

export interface AuthPageProps {
  /** Shown when Supabase isn't configured and user can return to Local Mode */
  onContinueLocal?: () => void
}

/**
 * LifeOS Authentication experience handling Sign In, Sign Up, email verification, and unconfigured setup state.
 */
export function AuthPage({ onContinueLocal }: AuthPageProps) {
  const { isConfigured, signIn, signUp, authError, clearAuthError } = useAuth()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [verificationMessage, setVerificationMessage] = useState<string | null>(
    null,
  )

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setValidationError(null)
    setVerificationMessage(null)
    clearAuthError()

    if (!email.trim() || !email.includes('@')) {
      setValidationError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters long.')
      return
    }

    setSubmitting(true)
    try {
      const result =
        mode === 'signin'
          ? await signIn(email, password)
          : await signUp(email, password, fullName)

      if (result.error) {
        setValidationError(result.error)
      } else if (result.needsEmailVerification && result.message) {
        setVerificationMessage(result.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10 text-ink">
      <div className="w-full max-w-md space-y-5">
        {/* Brand Header */}
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-purple text-white shadow-sm">
            <Sparkles className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-ink">
            LifeOS
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Your life, organized intelligently.
          </p>
        </div>

        {!isConfigured ? (
          <Card
            accent="lavender"
            padding="lg"
            title="Supabase Setup Required for Cloud Login"
            description="No Supabase environment variables were detected in .env."
            headerAction={
              <Badge variant="peach" dot>
                Unconfigured
              </Badge>
            }
          >
            <div className="space-y-4 text-sm text-[var(--text-secondary)]">
              <p>{getSupabaseConfigHelp()}</p>

              <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-ink">
                <li>
                  Copy <code className="rounded bg-white px-1.5 py-0.5">.env.example</code> to{' '}
                  <code className="rounded bg-white px-1.5 py-0.5">.env</code>.
                </li>
                <li>
                  Add your public <code className="rounded bg-white px-1.5 py-0.5">VITE_SUPABASE_URL</code> and{' '}
                  <code className="rounded bg-white px-1.5 py-0.5">VITE_SUPABASE_ANON_KEY</code>.
                </li>
                <li>
                  Run <code className="rounded bg-white px-1.5 py-0.5">supabase/migrations/001_lifeos_schema.sql</code> in Supabase SQL Editor.
                </li>
              </ol>

              {onContinueLocal && (
                <Button
                  fullWidth
                  variant="primary"
                  leftIcon={<ArrowLeft className="h-4 w-4" />}
                  onClick={onContinueLocal}
                >
                  Continue in Local Mode
                </Button>
              )}
            </div>
          </Card>
        ) : (
          <Card padding="lg">
            {/* Sign In / Sign Up Switcher */}
            <div
              className="mb-5 grid grid-cols-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-1"
              role="tablist"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                onClick={() => {
                  setMode('signin')
                  setValidationError(null)
                  setVerificationMessage(null)
                  clearAuthError()
                }}
                className={
                  mode === 'signin'
                    ? 'rounded-lg bg-white py-2 text-xs font-semibold text-purple shadow-2xs cursor-pointer'
                    : 'rounded-lg py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-ink cursor-pointer'
                }
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => {
                  setMode('signup')
                  setValidationError(null)
                  setVerificationMessage(null)
                  clearAuthError()
                }}
                className={
                  mode === 'signup'
                    ? 'rounded-lg bg-white py-2 text-xs font-semibold text-purple shadow-2xs cursor-pointer'
                    : 'rounded-lg py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-ink cursor-pointer'
                }
              >
                Create Account
              </button>
            </div>

            {verificationMessage ? (
              <div className="space-y-4 rounded-2xl border border-mint/70 bg-[var(--color-mint-soft)] p-4 text-sm text-[#0E6B4B]">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Verify your email address</p>
                    <p className="mt-1 text-xs leading-relaxed">
                      {verificationMessage}
                    </p>
                  </div>
                </div>
                <Button
                  fullWidth
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setVerificationMessage(null)
                    setMode('signin')
                  }}
                >
                  Back to Sign In
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {mode === 'signup' && (
                  <Input
                    label="Full Name (Optional)"
                    placeholder="e.g., Alex Morgan"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                  />
                )}

                <Input
                  label="Email Address"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  leftIcon={<Mail className="h-4 w-4" />}
                  required
                />

                <Input
                  label="Password"
                  type="password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  leftIcon={<Lock className="h-4 w-4" />}
                  required
                />

                {(validationError || authError) && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{validationError ?? authError}</span>
                  </div>
                )}

                <Button
                  fullWidth
                  type="submit"
                  variant="primary"
                  disabled={submitting}
                >
                  {submitting
                    ? mode === 'signin'
                      ? 'Signing in...'
                      : 'Creating account...'
                    : mode === 'signin'
                      ? 'Sign In to LifeOS'
                      : 'Sign Up'}
                </Button>
              </form>
            )}
          </Card>
        )}
      </div>
    </div>
  )
}
