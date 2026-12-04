// Shared types, constants and helpers used by both the extension and the dashboard.

export {
  DEFAULT_REFERENCE_TYPE,
  PLATFORMS,
  POST_FORMATS,
  PRODUCT_NAME,
  REFERENCE_TYPE_GROUPS,
  REFERENCE_TYPES,
  isPlatform,
  isPostFormat,
  isReferenceType,
} from './constants.ts'
export type { Platform, PostFormat, ReferenceType } from './constants.ts'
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
export { COPY_LINK_HELP, parseSocialTitle, parseSocialUrl } from './social.ts'
export type { PreviewSource, SocialLink } from './social.ts'
export { referencesToCsv, referencesToJson } from './export.ts'
export { STARTING_CLIENT_NAMES, createSampleData } from './sample-data.ts'
export { SCREENSHOT_BUCKET, TABLES, clientFromRow, clientToRow, friendlyDbError, referenceFromRow, referenceToRow } from './db.ts'
export type { ClientRow, ReferenceRow } from './db.ts'
