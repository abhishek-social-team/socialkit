// Shared types and constants used by both the extension and the dashboard.

export const PRODUCT_NAME = 'Social Research Desk'

// The reference types a user can pick when saving something (MVP feature E).
export const REFERENCE_TYPES = [
  'Competitor post',
  'Article',
  'Creative',
  'Industry research',
  'Campaign',
  'Video',
  'Other',
] as const

export type ReferenceType = (typeof REFERENCE_TYPES)[number]
