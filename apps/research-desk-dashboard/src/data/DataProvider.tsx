import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  SCREENSHOT_BUCKET,
  STARTING_CLIENT_NAMES,
  TABLES,
  clientFromRow,
  clientToRow,
  friendlyDbError,
  referenceFromRow,
  referenceToRow,
} from '@socialkit/shared'
import type { Client, ClientRow, Reference, ReferenceRow } from '@socialkit/shared'
import { useAuth } from '../auth/AuthContext.ts'
import { supabase } from '../lib/supabase.ts'
import { DataContext } from './DataContext.ts'
import type { DataContextValue } from './DataContext.ts'

// Supabase returns at most 1,000 rows per request, so references are loaded
// in pages of 1,000 until everything has arrived.
const PAGE_SIZE = 1000
async function loadAllReferences(): Promise<{ rows: ReferenceRow[]; error: { code?: string; message?: string } | null }> {
  const rows: ReferenceRow[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from(TABLES.references)
      .select('*')
      .order('created_at', { ascending: false })
      .order('id')
      .range(from, from + PAGE_SIZE - 1)
    if (error) return { rows, error }
    rows.push(...(data as ReferenceRow[]))
    if (data.length < PAGE_SIZE) return { rows, error: null }
  }
}

// Deletes screenshot files from the private bucket (after their references are
// deleted). Best effort: a failure here never blocks the delete itself.
async function removeScreenshots(paths: Array<string | null>): Promise<void> {
  const files = paths.filter((p): p is string => Boolean(p))
  for (let i = 0; i < files.length; i += 100) {
    await supabase.storage.from(SCREENSHOT_BUCKET).remove(files.slice(i, i + 100))
  }
}

// Loads the signed-in user's clients and references from Supabase and sends
// every change there. Row Level Security in the database makes sure only the
// user's own rows are ever returned or changed.
export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [status, setStatus] = useState<DataContextValue['status']>('loading')
  const [clients, setClients] = useState<Client[]>([])
  const [references, setReferences] = useState<Reference[]>([])
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    if (!userId) return
    const [c, r] = await Promise.all([
      supabase.from(TABLES.clients).select('*').order('name'),
      loadAllReferences(),
    ])
    if (c.error || r.error) {
      setError(friendlyDbError(c.error ?? r.error))
      setStatus('error')
      return
    }
    setClients((c.data as ClientRow[]).map(clientFromRow))
    setReferences(r.rows.map(referenceFromRow))
    setError(null)
    setStatus('ready')
  }, [userId])

  // Load once when the dashboard opens. (Signing out removes this whole
  // component, so the next account always starts fresh.)
  useEffect(() => {
    // Fetching from the database is what this effect is for; state is set after the reply.
    // eslint-disable-next-line react/set-state-in-effect
    void reload()
  }, [reload])

  const value = useMemo<DataContextValue>(() => {
    const fail = (e: { code?: string; message?: string } | null) => {
      setError(friendlyDbError(e))
      return null
    }
    return {
      status,
      clients,
      references,
      error,
      clearError: () => setError(null),
      reload,

      addClient: async (input) => {
        const { data, error: e } = await supabase.from(TABLES.clients).insert(clientToRow(input)).select().single()
        if (e) return fail(e)
        const client = clientFromRow(data as ClientRow)
        setClients((list) => [...list, client])
        return client
      },

      updateClient: async (id, input) => {
        const { data, error: e } = await supabase.from(TABLES.clients).update(clientToRow(input)).eq('id', id).select().single()
        if (e) return fail(e) ?? false
        const client = clientFromRow(data as ClientRow)
        setClients((list) => list.map((c) => (c.id === id ? client : c)))
        return true
      },

      // The database also deletes the client's references (on delete cascade).
      deleteClient: async (id) => {
        const shots = references.filter((r) => r.clientId === id).map((r) => r.screenshotPath)
        const { error: e } = await supabase.from(TABLES.clients).delete().eq('id', id)
        if (e) return fail(e) ?? false
        void removeScreenshots(shots)
        setClients((list) => list.filter((c) => c.id !== id))
        setReferences((list) => list.filter((r) => r.clientId !== id))
        return true
      },

      addReference: async (input) => {
        const { data, error: e } = await supabase.from(TABLES.references).insert(referenceToRow(input)).select().single()
        if (e) return fail(e)
        const reference = referenceFromRow(data as ReferenceRow)
        setReferences((list) => [reference, ...list])
        return reference
      },

      updateReference: async (id, input) => {
        const { data, error: e } = await supabase.from(TABLES.references).update(referenceToRow(input)).eq('id', id).select().single()
        if (e) return fail(e) ?? false
        const reference = referenceFromRow(data as ReferenceRow)
        setReferences((list) => list.map((r) => (r.id === id ? reference : r)))
        return true
      },

      deleteReference: async (id) => {
        const shot = references.find((r) => r.id === id)?.screenshotPath ?? null
        const { error: e } = await supabase.from(TABLES.references).delete().eq('id', id)
        if (e) return fail(e) ?? false
        void removeScreenshots([shot])
        setReferences((list) => list.filter((r) => r.id !== id))
        return true
      },

      addStartingClients: async () => {
        const have = new Set(clients.map((c) => c.name.trim().toLowerCase()))
        const missing = STARTING_CLIENT_NAMES.filter((name) => !have.has(name.toLowerCase()))
        if (missing.length === 0) return 0
        const { data, error: e } = await supabase
          .from(TABLES.clients)
          .insert(missing.map((name) => ({ name })))
          .select()
        if (e) return fail(e)
        const added = (data as ClientRow[]).map(clientFromRow)
        setClients((list) => [...list, ...added])
        return added.length
      },

      clearAllData: async () => {
        if (!userId) return false
        const shots = references.map((r) => r.screenshotPath)
        const { error: e } = await supabase.from(TABLES.clients).delete().eq('user_id', userId)
        if (e) return fail(e) ?? false
        void removeScreenshots(shots)
        setClients([])
        setReferences([])
        return true
      },
    }
  }, [status, clients, references, error, reload, userId])

  return <DataContext value={value}>{children}</DataContext>
}
