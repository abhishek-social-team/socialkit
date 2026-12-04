import { TABLES, clientFromRow, friendlyDbError } from '@socialkit/shared'
import type { Client, ClientRow } from '@socialkit/shared'
import { supabase } from './lib/supabase.ts'

// Your clients, from the database (only your own: Row Level Security).
export async function loadClients(): Promise<{ clients: Client[]; error: string | null }> {
  const { data, error } = await supabase.from(TABLES.clients).select('*').order('name')
  if (error) return { clients: [], error: friendlyDbError(error) }
  return { clients: (data as ClientRow[]).map(clientFromRow), error: null }
}

// Tags you used on your 300 most recent references, most used first, so tag
// suggestions reuse your own tags. Returns [] if anything fails.
export async function loadRecentTags(): Promise<string[]> {
  const { data, error } = await supabase.from(TABLES.references).select('tags').order('created_at', { ascending: false }).limit(300)
  if (error || !data) return []
  const counts = new Map<string, number>()
  for (const row of data as Array<{ tags: string[] | null }>) for (const tag of row.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([tag]) => tag)
}
