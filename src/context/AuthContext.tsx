import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import {
  fetchOrCreateUserProfile,
  updateUserProfileRemote,
} from '../services/cloudDataService'
import {
  AuthContext,
  type AuthActionResult,
  type AuthContextValue,
  type UserProfile,
} from './authContextDef'

/**
 * Manages Supabase authentication session, email verification states, and user profile preferences.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured)
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)

  const syncProfileForUser = useCallback(async (activeUser: User | null) => {
    if (!activeUser || !supabase) {
      setProfile(null)
      return
    }
    try {
      const loadedProfile = await fetchOrCreateUserProfile(activeUser)
      setProfile(loadedProfile)
    } catch (error) {
      console.warn('Unable to load user profile from Supabase.', error)
      setProfile({
        id: activeUser.id,
        email: activeUser.email ?? '',
        fullName:
          typeof activeUser.user_metadata?.full_name === 'string'
            ? activeUser.user_metadata.full_name
            : null,
        dailyAvailableMinutes: 240,
      })
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return
    }

    let isMounted = true

    supabase.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (!isMounted) return
        if (error) {
          setAuthError(error.message)
        }
        setSession(data.session ?? null)
        setUser(data.session?.user ?? null)
        await syncProfileForUser(data.session?.user ?? null)
        if (isMounted) setIsLoading(false)
      })
      .catch((error: unknown) => {
        if (!isMounted) return
        setAuthError(
          error instanceof Error ? error.message : 'Failed to load session.',
        )
        setIsLoading(false)
      })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (!isMounted) return
        setSession(nextSession)
        setUser(nextSession?.user ?? null)
        void syncProfileForUser(nextSession?.user ?? null)
      },
    )

    return () => {
      isMounted = false
      listener.subscription.unsubscribe()
    }
  }, [syncProfileForUser])

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return {
          error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.',
        }
      }

      setAuthError(null)
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error) {
        setAuthError(error.message)
        return { error: error.message }
      }

      setSession(data.session ?? null)
      setUser(data.user ?? null)
      await syncProfileForUser(data.user ?? null)
      return { message: 'Signed in successfully.' }
    },
    [syncProfileForUser],
  )

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      fullName?: string,
    ): Promise<AuthActionResult> => {
      if (!supabase) {
        return {
          error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.',
        }
      }

      setAuthError(null)
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo:
            typeof window !== 'undefined' ? window.location.origin : undefined,
          data: fullName?.trim()
            ? { full_name: fullName.trim() }
            : undefined,
        },
      })

      if (error) {
        setAuthError(error.message)
        return { error: error.message }
      }

      if (!data.session) {
        return {
          needsEmailVerification: true,
          message:
            'Account created! Please check your inbox and confirm your email address before signing in.',
        }
      }

      setSession(data.session)
      setUser(data.user ?? null)
      await syncProfileForUser(data.user ?? null)
      return { message: 'Account created and signed in.' }
    },
    [syncProfileForUser],
  )

  const signOut = useCallback(async () => {
    if (!supabase) return
    setAuthError(null)
    const { error } = await supabase.auth.signOut()
    if (error) {
      setAuthError(error.message)
      return
    }
    setSession(null)
    setUser(null)
    setProfile(null)
  }, [])

  const updateProfilePreferences = useCallback(
    async (updates: {
      fullName?: string
      dailyAvailableMinutes?: number
    }): Promise<AuthActionResult> => {
      if (!supabase || !user) {
        return { error: 'Sign in with Supabase to save cloud preferences.' }
      }

      try {
        const updated = await updateUserProfileRemote(user.id, {
          email: user.email ?? '',
          ...updates,
        })
        setProfile(updated)
        return { message: 'Preferences saved to your account.' }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Could not update profile.'
        return { error: message }
      }
    },
    [user],
  )

  const clearAuthError = useCallback(() => setAuthError(null), [])

  const value = useMemo<AuthContextValue>(
    () => ({
      isConfigured: isSupabaseConfigured,
      isLoading,
      user,
      session,
      profile,
      authError,
      signIn,
      signUp,
      signOut,
      updateProfilePreferences,
      clearAuthError,
    }),
    [
      isLoading,
      user,
      session,
      profile,
      authError,
      signIn,
      signUp,
      signOut,
      updateProfilePreferences,
      clearAuthError,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
