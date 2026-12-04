// Converts between database rows (supabase/migrations) and the app's types.
// Database columns use snake_case; the app uses camelCase.
import { isPlatform, isPostFormat, isReferenceType } from './constants.ts'
import type { Client, ClientInput, Reference, ReferenceInput } from './types.ts'

export const TABLES = { clients: 'clients', references: 'research_references' } as const
export const SCREENSHOT_BUCKET = 'screenshots'

export type ClientRow = {
  id: string
  user_id: string
  name: string
  industry: string
  website: string
  description: string
  created_at: string
}

export type ReferenceRow = {
  id: string
  user_id: string
  client_id: string
  title: string
  url: string
  type: string
  tags: string[]
  why: string
  selected_text: string
  author: string
  platform: string
  account: string
  post_format: string
  screenshot_path: string | null
  source: string
  created_at: string
}

export function clientFromRow(row: ClientRow): Client {
  return {
    id: row.id,
    name: row.name,
    industry: row.industry,
    website: row.website,
    description: row.description,
    createdAt: row.created_at,
  }
}

// user_id is filled in by the database (the signed-in user).
export function clientToRow(input: ClientInput) {
  return { name: input.name, industry: input.industry, website: input.website, description: input.description }
}

export function referenceFromRow(row: ReferenceRow): Reference {
  return {
    id: row.id,
    clientId: row.client_id,
    title: row.title,
    url: row.url,
    type: isReferenceType(row.type) ? row.type : 'Other',
    tags: row.tags ?? [],
    why: row.why,
    selectedText: row.selected_text,
    author: row.author,
    platform: isPlatform(row.platform) ? row.platform : '',
    account: row.account,
    postFormat: isPostFormat(row.post_format) ? row.post_format : '',
    screenshotPath: row.screenshot_path,
    source: row.source === 'extension' ? 'extension' : 'manual',
    createdAt: row.created_at,
  }
}

export function referenceToRow(input: ReferenceInput) {
  return {
    client_id: input.clientId,
    title: input.title,
    url: input.url,
    type: input.type,
    tags: input.tags,
    why: input.why,
    selected_text: input.selectedText,
    author: input.author,
    platform: input.platform,
    account: input.account,
    post_format: input.postFormat,
    screenshot_path: input.screenshotPath,
    source: input.source,
  }
}

// Turns a database error into a sentence people can act on.
export function friendlyDbError(error: { code?: string; message?: string } | null | undefined): string {
  if (!error) return 'Something went wrong. Please try again.'
  if (error.code === '23505') return 'You already have a client with that name.'
  if (error.code === '23503') return 'That client no longer exists. Refresh and try again.'
  if (error.code === '23514') return 'Some details are too long or not valid. Please check and try again.'
  if (error.code === 'PGRST301' || error.code === 'PGRST303' || error.code === '42501' || /jwt expired/i.test(error.message ?? '')) return 'Your session has expired. Please sign in again.'
  if (/fetch|network/i.test(error.message ?? '')) return "Can't reach the server. Check your internet connection."
  return error.message || 'Something went wrong. Please try again.'
}
