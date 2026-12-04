import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { createId, createSampleData } from '@socialkit/shared'
import type { ResearchData } from '@socialkit/shared'
import { DataContext } from './DataContext.ts'
import type { DataContextValue } from './DataContext.ts'

// Temporary: keeps the sample data in this browser (localStorage) so changes
// survive a page refresh. Replaced by Supabase in Phase 4.
// v2: switched to the agency's real client list (old v1 sample data is ignored).
const STORAGE_KEY = 'research-desk:preview-data:v2'

function loadData(): ResearchData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as ResearchData
      if (Array.isArray(parsed.clients) && Array.isArray(parsed.references)) {
        // Items saved before social posts existed have no platform/account/format.
        const references = parsed.references.map((r) => ({ ...r, platform: r.platform ?? '', account: r.account ?? '', postFormat: r.postFormat ?? '' }))
        return { clients: parsed.clients, references }
      }
    }
  } catch {
    // Broken or missing saved data: fall back to fresh sample data.
  }
  return createSampleData()
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ResearchData>(loadData)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const value = useMemo<DataContextValue>(
    () => ({
      clients: data.clients,
      references: data.references,
      addClient: (input) => {
        const client = { ...input, id: createId(), createdAt: new Date().toISOString() }
        setData((d) => ({ ...d, clients: [...d.clients, client] }))
        return client
      },
      updateClient: (id, input) =>
        setData((d) => ({ ...d, clients: d.clients.map((c) => (c.id === id ? { ...c, ...input } : c)) })),
      deleteClient: (id) =>
        // A reference must always belong to a client, so its references go too.
        setData((d) => ({
          clients: d.clients.filter((c) => c.id !== id),
          references: d.references.filter((r) => r.clientId !== id),
        })),
      addReference: (input) => {
        const reference = { ...input, id: createId(), createdAt: new Date().toISOString() }
        setData((d) => ({ ...d, references: [reference, ...d.references] }))
        return reference
      },
      updateReference: (id, input) =>
        setData((d) => ({ ...d, references: d.references.map((r) => (r.id === id ? { ...r, ...input } : r)) })),
      deleteReference: (id) => setData((d) => ({ ...d, references: d.references.filter((r) => r.id !== id) })),
      resetSampleData: () => setData(createSampleData()),
      clearAllData: () => setData({ clients: [], references: [] }),
    }),
    [data],
  )

  return <DataContext value={value}>{children}</DataContext>
}
