// Shared types, constants and helpers used by both the extension and the dashboard.

export { PRODUCT_NAME, REFERENCE_TYPES } from './constants.ts'
export type { ReferenceType } from './constants.ts'
export type { Client, ClientInput, Reference, ReferenceInput, ResearchData } from './types.ts'
export {
  createId,
  domainFromUrl,
  formatDate,
  formatTags,
  normalizeUrl,
  parseTags,
  safeUrl,
} from './utils.ts'
export { referencesToCsv, referencesToJson } from './export.ts'
export { createSampleData } from './sample-data.ts'
