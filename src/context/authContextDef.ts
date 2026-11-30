import { createContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'

export interface UserProfile {
  id: string
  email: string
  fullName: string | null
  dailyAvailableMinutes: number
}

export interface AuthActionResult {
  error?: string
  needsEmailVerification?: boolean
  message?: string
}

export interface AuthContextValue {
  isConfigured: boolean
  isLoading: boolean
  user: User | null
  session: Session | null
  profile: UserProfile | null
  authError: string | null
  signIn: (email: string, password: string) => Promise<AuthActionResult>
  signUp: (
    email: string,
    password: string,
    fullName?: string,
  ) => Promise<AuthActionResult>
  signOut: () => Promise<void>
  updateProfilePreferences: (updates: {
    fullName?: string
    dailyAvailableMinutes?: number
  }) => Promise<AuthActionResult>
  clearAuthError: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
)
