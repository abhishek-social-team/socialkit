// Shared types, constants and helpers used by both the extension and the dashboard.

export {
  DEFAULT_REFERENCE_TYPE,
  PRODUCT_NAME,
  REFERENCE_TYPE_GROUPS,
  REFERENCE_TYPES,
  isReferenceType,
} from './constants.ts'
export type { ReferenceType } from './constants.ts'
export type { Client, ClientInput, Reference, ReferenceInput, ResearchData } from './types.ts'
export {
  createId,
  domainFromUrl,
  formatDate,
  formatTags,
  normalizeTag,
  normalizeUrl,
  parseTags,
  safeUrl,
} from './utils.ts'
export { suggestTags, suggestType } from './suggest.ts'
export type { PageDetails } from './suggest.ts'
export { referencesToCsv, referencesToJson } from './export.ts'
export { createSampleData } from './sample-data.ts'
