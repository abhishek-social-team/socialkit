import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase.ts'
import { AuthContext } from './AuthContext.ts'
import type { AuthValue } from './AuthContext.ts'

// Keeps track of who is signed in. Supabase stores the session in this
// browser and refreshes it automatically.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  const value = useMemo<AuthValue>(
    () => ({
      status: session === undefined ? 'loading' : session ? 'signed-in' : 'signed-out',
      user: session?.user ?? null,
      signOut: async () => {
        await supabase.auth.signOut()
      },
    }),
    [session],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
