import { createContext, useContext } from 'react'
import type { Client, ClientInput, Reference, ReferenceInput } from '@socialkit/shared'

// Everything the screens can read and do with research data, stored in
// Supabase. Every change is sent to the database first; the screen updates
// when the database confirms it. If something fails, `error` explains why
// (shown in a banner) and the function returns null / false.
export type DataContextValue = {
  status: 'loading' | 'ready' | 'error'
  clients: Client[]
  references: Reference[]
  error: string | null
  clearError: () => void
  reload: () => Promise<void>
  addClient: (input: ClientInput) => Promise<Client | null>
  updateClient: (id: string, input: ClientInput) => Promise<boolean>
  deleteClient: (id: string) => Promise<boolean>
  addReference: (input: ReferenceInput) => Promise<Reference | null>
  updateReference: (id: string, input: ReferenceInput) => Promise<boolean>
  deleteReference: (id: string) => Promise<boolean>
  // Adds any of the starting clients you don't have yet. Returns how many were added.
  addStartingClients: () => Promise<number | null>
  // Deletes all your clients (and so all your references).
  clearAllData: () => Promise<boolean>
}

export const DataContext = createContext<DataContextValue | null>(null)

export function useData(): DataContextValue {
  const value = useContext(DataContext)
  if (!value) throw new Error('useData must be used inside <DataProvider>')
  return value
}
