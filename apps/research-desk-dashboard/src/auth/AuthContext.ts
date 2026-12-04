import { createContext, useContext } from 'react'
import type { User } from '@supabase/supabase-js'

export type AuthValue = {
  status: 'loading' | 'signed-in' | 'signed-out'
  user: User | null
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthValue | null>(null)

export function useAuth(): AuthValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>')
  return value
}
