import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

const PLACEHOLDER_TOKENS = ['your-project-id', 'your-supabase-anon-key', 'YOUR_']

function hasRealValue(value: string): boolean {
  if (!value) return false
  return !PLACEHOLDER_TOKENS.some((token) => value.includes(token))
}

export const isSupabaseConfigured =
  hasRealValue(rawUrl) && hasRealValue(rawAnonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export function getSupabaseConfigHelp(): string {
  if (isSupabaseConfigured) {
    return 'Supabase environment variables are configured.'
  }
  return 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file (see .env.example and SUPABASE_SETUP.md) to enable cloud login and sync.'
}
