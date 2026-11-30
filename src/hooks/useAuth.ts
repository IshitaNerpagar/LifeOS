import { useContext } from 'react'
import { AuthContext, type AuthContextValue } from '../context/authContextDef'

/**
 * Custom hook to access Supabase authentication state and actions.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an <AuthProvider>.')
  }
  return context
}
