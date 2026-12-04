// Rule-based suggestions for the capture popup (no AI, no network calls).
// They only pre-fill choices; the user reviews everything before saving.
import type { ReferenceType } from './constants.ts'
import { domainFromUrl, normalizeTag } from './utils.ts'

// What the extension reads from the page the user is on, after they click it.
export type PageDetails = {
  title: string
  url: string
  selectedText: string
  description: string // used only for matching tags; not saved
  author: string
  siteName: string
  ogType: string // the page's own label, e.g. "article" or "video.other"
  keywords: string[] // the page's own keywords / topic tags
}

// Words that are too generic to be useful as tags.
const GENERIC_TAGS = new Set([
  'news', 'home', 'blog', 'article', 'articles', 'page', 'post', 'posts', 'video', 'videos', 'latest',
  'top-stories', 'homepage', 'main', 'default', 'general', 'uncategorized', 'misc', 'other', 'feature', 'features',
])

const MAX_SUGGESTIONS = 8

function isUsefulTag(tag: string, siteWords: Set<string>): boolean {
  if (tag.length < 2 || tag.length > 30) return false
  if (tag.split('-').length > 3) return false // long phrases make poor tags
  if (/^\d+$/.test(tag)) return false
  if (GENERIC_TAGS.has(tag) || siteWords.has(tag)) return false
  return true
}

export function suggestTags(page: PageDetails, existingTags: string[] = []): string[] {
  const domain = domainFromUrl(page.url)
  const siteWords = new Set([normalizeTag(page.siteName), ...domain.split('.').map(normalizeTag)].filter(Boolean))

  const candidates: string[] = []
  // 1. Hashtags in the text the user highlighted.
  for (const match of page.selectedText.matchAll(/#([\p{L}\p{N}_]+)/gu)) candidates.push(match[1])
  // 2. Tags the user already uses that appear on this page.
  const pageText = `${page.title} ${page.selectedText} ${page.description}`.toLowerCase()
  for (const tag of existingTags) {
    const words = tag.replace(/-/g, ' ')
    if (words.length >= 2 && new RegExp(`(^|[^\\p{L}\\p{N}])${words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'u').test(pageText)) {
      candidates.push(tag)
    }
  }
  // 3. The page's own keywords and topic tags.
  candidates.push(...page.keywords)

  const result: string[] = []
  for (const raw of candidates) {
    const tag = normalizeTag(raw)
    if (isUsefulTag(tag, siteWords) && !result.includes(tag)) result.push(tag)
    if (result.length === MAX_SUGGESTIONS) break
  }
  return result
}

const VIDEO_DOMAINS = ['youtube.com', 'youtu.be', 'vimeo.com']

// Returns a type only when the page clearly says what it is; otherwise null
// (the popup then keeps its normal default).
export function suggestType(page: PageDetails): ReferenceType | null {
  const domain = domainFromUrl(page.url)
  if (VIDEO_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`))) return 'Video'
  if (page.ogType.startsWith('video')) return 'Video'
  if (page.ogType === 'article') return 'Article / blog'
  return null
}
