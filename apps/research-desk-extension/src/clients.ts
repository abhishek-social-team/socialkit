import { createSampleData } from '@socialkit/shared'

// Preview: the client list comes from the starting data. Phase 4 loads your real clients.
export const CLIENTS = [...createSampleData().clients].sort((a, b) => a.name.localeCompare(b.name))
