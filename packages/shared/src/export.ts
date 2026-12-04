import type { Client, Reference } from './types.ts'
import { domainFromUrl } from './utils.ts'

const CSV_COLUMNS = [
  'title',
  'url',
  'domain',
  'client',
  'type',
  'tags',
  'why',
  'selected_text',
  'author',
  'platform',
  'account',
  'post_format',
  'source',
  'saved_at',
] as const

function csvCell(value: string): string {
  // Stop spreadsheet apps from running a cell as a formula (CSV injection).
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

export function referencesToCsv(references: Reference[], clients: Client[]): string {
  const clientName = new Map(clients.map((c) => [c.id, c.name]))
  const rows = references.map((r) =>
    [
      r.title,
      r.url,
      domainFromUrl(r.url),
      clientName.get(r.clientId) ?? '',
      r.type,
      r.tags.join(', '),
      r.why,
      r.selectedText,
      r.author,
      r.platform,
      r.account,
      r.postFormat,
      r.source,
      r.createdAt,
    ].map(csvCell),
  )
  // The ﻿ mark at the start makes Excel read accents and emoji correctly.
  return '﻿' + [CSV_COLUMNS.join(','), ...rows.map((row) => row.join(','))].join('\r\n')
}

// allClients: a full backup keeps every client, even ones with no references yet.
export function referencesToJson(references: Reference[], clients: Client[], options: { allClients?: boolean } = {}): string {
  const usedClientIds = new Set(references.map((r) => r.clientId))
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      clients: options.allClients ? clients : clients.filter((c) => usedClientIds.has(c.id)),
      references,
    },
    null,
    2,
  )
}
