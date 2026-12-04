import { TABLES, clientFromRow, friendlyDbError } from '@socialkit/shared'
import type { Client, ClientRow } from '@socialkit/shared'
import { supabase } from './lib/supabase.ts'

// Your clients, from the database (only your own: Row Level Security).
export async function loadClients(): Promise<{ clients: Client[]; error: string | null }> {
  const { data, error } = await supabase.from(TABLES.clients).select('*').order('name')
  if (error) return { clients: [], error: friendlyDbError(error) }
  return { clients: (data as ClientRow[]).map(clientFromRow), error: null }
}
