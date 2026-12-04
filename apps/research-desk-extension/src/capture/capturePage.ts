import { parseSocialUrl, safeUrl } from '@socialkit/shared'
import type { PageDetails } from '@socialkit/shared'
import { SAMPLE_PAGE } from '../config.ts'
import { extractPage } from './extractPage.ts'

// full:        title, link, highlighted text, author and keywords were read
// basic:       only the title and link (Chrome blocked reading the page itself)
// social:      a social platform: we never read these pages, only use the link
// unsupported: not a normal web page (chrome:// pages, the Web Store, files)
// preview:     running outside Chrome (npm run dev:extension), sample page shown
export type CaptureStatus = 'full' | 'basic' | 'social' | 'unsupported' | 'preview'

export type CapturedPage = PageDetails & { status: CaptureStatus }

const EMPTY: PageDetails = { title: '', url: '', selectedText: '', description: '', author: '', siteName: '', ogType: '', keywords: [] }

export async function captureCurrentPage(): Promise<CapturedPage> {
  if (typeof chrome === 'undefined' || !chrome.tabs?.query) {
    return { ...EMPTY, ...SAMPLE_PAGE, status: 'preview' }
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  const url = tab?.url ? safeUrl(tab.url) : null
  if (!tab?.id || !url) {
    return { ...EMPTY, title: tab?.title ?? '', status: 'unsupported' }
  }

  const basic: CapturedPage = { ...EMPTY, title: tab.title ?? '', url, status: 'basic' }

  // Social platforms: use only the link and tab title. Their terms forbid
  // browser add-ons from scraping, and we never touch the user's session.
  if (parseSocialUrl(url)) return { ...basic, status: 'social' }

  try {
    const [injection] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: extractPage })
    const page = injection?.result
    if (!page) return basic
    return { ...page, url, title: page.title || basic.title, status: 'full' }
  } catch {
    // Some pages (for example the PDF viewer or other extensions) cannot be read.
    return basic
  }
}
