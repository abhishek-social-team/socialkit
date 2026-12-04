import type { Platform, PostFormat, ReferenceType } from './constants.ts'

export type Client = {
  id: string
  name: string
  industry: string
  website: string
  description: string
  createdAt: string // ISO date
}

export type Reference = {
  id: string
  clientId: string // required: every reference belongs to a client
  title: string
  url: string
  type: ReferenceType
  tags: string[] // stored lowercase, without '#'
  why: string // "Why are you saving this?" (also serves as notes)
  selectedText: string // highlighted text, or the post's text for social posts
  author: string
  // Social posts only (empty for articles and other pages):
  platform: Platform | ''
  account: string // page or person who posted, e.g. "@nasscom"
  postFormat: PostFormat | ''
  screenshotPath: string | null // location in the private "screenshots" storage bucket
  source: 'extension' | 'manual'
  createdAt: string // ISO date
}

export type ClientInput = Omit<Client, 'id' | 'createdAt'>
export type ReferenceInput = Omit<Reference, 'id' | 'createdAt'>

export type ResearchData = {
  clients: Client[]
  references: Reference[]
}
