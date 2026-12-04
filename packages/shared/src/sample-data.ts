// Starting data used until Supabase is connected (Phase 4).
// Clients only: their libraries start empty so no made-up research is
// attached to real company names. Industry, website and description can be
// filled in from the Clients screen.
import type { Client, ResearchData } from './types.ts'

const CLIENT_NAMES: Array<[id: string, name: string]> = [
  ['c-amazon-ads', 'Amazon Ads'],
  ['c-capgemini-india', 'Capgemini India'],
  ['c-ankit-jindal', 'Ankit Jindal'],
  ['c-gdai', 'GDAI'],
  ['c-kirloskar-electric', 'Kirloskar Electric'],
  ['c-ester-industries', 'Ester Industries'],
  ['c-experian-india', 'Experian India'],
  ['c-crown-information-management', 'Crown Information Management'],
  ['c-mastek', 'Mastek'],
  ['c-nasscom', 'Nasscom'],
]

export function createSampleData(): ResearchData {
  const createdAt = '2026-12-04T09:00:00Z'
  const clients: Client[] = CLIENT_NAMES.map(([id, name]) => ({
    id,
    name,
    industry: '',
    website: '',
    description: '',
    createdAt,
  }))
  return { clients, references: [] }
}
