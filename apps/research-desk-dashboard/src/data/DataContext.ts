import { createContext, useContext } from 'react'
import type { Client, ClientInput, Reference, ReferenceInput } from '@socialkit/shared'

// Everything the screens can read and do with research data.
// Today this is backed by sample data in the browser; in Phase 4 the same
// functions will talk to Supabase, so the screens will not need to change much.
export type DataContextValue = {
  clients: Client[]
  references: Reference[]
  addClient: (input: ClientInput) => Client
  updateClient: (id: string, input: ClientInput) => void
  deleteClient: (id: string) => void
  addReference: (input: ReferenceInput) => Reference
  updateReference: (id: string, input: ReferenceInput) => void
  deleteReference: (id: string) => void
  resetSampleData: () => void
  clearAllData: () => void
}

export const DataContext = createContext<DataContextValue | null>(null)

export function useData(): DataContextValue {
  const value = useContext(DataContext)
  if (!value) throw new Error('useData must be used inside <DataProvider>')
  return value
}
