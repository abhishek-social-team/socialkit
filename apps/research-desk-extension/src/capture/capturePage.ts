import { parseSocialUrl, safeUrl } from '@socialkit/shared'
import type { PageDetails } from '@socialkit/shared'
import { SAMPLE_PAGE } from '../config.ts'
import { takePendingCapture } from '../pending.ts'
import { extractPage } from './extractPage.ts'

// full:        title, link, highlighted text, author and keywords were read
// basic:       only the title and link (Chrome blocked reading the page itself)
// social:      a social platform: we never read these pages, only use the link
// link:        a link the user right-clicked (not the page they are on)
// unsupported: not a normal web page (chrome:// pages, the Web Store, files)
// preview:     running outside Chrome (npm run dev:extension), sample page shown
export type CaptureStatus = 'full' | 'basic' | 'social' | 'link' | 'unsupported' | 'preview'

export type CapturedPage = PageDetails & { status: CaptureStatus; windowId: number | null }

// What the popup starts with: the page, plus whether to open in post mode.
export type CaptureStart = {
  page: CapturedPage
  postUrl: string | null // set when the popup should open "Paste a post link" with this link
  postText: string
}

const EMPTY: PageDetails = { title: '', url: '', selectedText: '', description: '', author: '', siteName: '', ogType: '', keywords: [] }

async function readTab(tab: { id?: number; url?: string; title?: string; windowId?: number } | undefined): Promise<CapturedPage> {
  const url = tab?.url ? safeUrl(tab.url) : null
  const windowId = tab?.windowId ?? null
  if (!tab?.id || !url) return { ...EMPTY, title: tab?.title ?? '', status: 'unsupported', windowId }

  const basic: CapturedPage = { ...EMPTY, title: tab.title ?? '', url, status: 'basic', windowId }
  // Social platforms: use only the link and tab title. Their terms forbid
  // browser add-ons from scraping, and we never touch the user's session.
  if (parseSocialUrl(url)) return { ...basic, status: 'social' }

  try {
    const [injection] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: extractPage })
    const page = injection?.result
    if (!page) return basic
    return { ...page, url, title: page.title || basic.title, status: 'full', windowId }
  } catch {
    // Some pages (for example the PDF viewer or other extensions) cannot be read.
    return basic
  }
}

// On a social feed: if the user has just copied a single post's link, use it.
// Reads the clipboard once, when the popup opens; anything that is not a
// social post link is ignored and never stored.
async function copiedPostLink(): Promise<string | null> {
  try {
    const text = (await navigator.clipboard.readText()).trim()
    if (text.length > 2000 || /s/.test(text)) return null
    return parseSocialUrl(text)?.isPost ? text : null
  } catch {
    return null // clipboard empty, not text, or not allowed
  }
}

export async function startCapture(): Promise<CaptureStart> {
  if (typeof chrome === 'undefined' || !chrome.tabs?.query) {
    return { page: { ...EMPTY, ...SAMPLE_PAGE, status: 'preview', windowId: null }, postUrl: null, postText: '' }
  }

  const pending = await takePendingCapture()

  // Right-click "Save link to Research Desk"
  if (pending?.kind === 'link' && pending.linkUrl) {
    const page: CapturedPage = { ...EMPTY, url: pending.pageUrl, title: pending.pageTitle, status: 'social', windowId: pending.windowId }
    if (parseSocialUrl(pending.linkUrl)) return { page, postUrl: pending.linkUrl, postText: '' }
    // An ordinary link (an article): open "This page" with that link filled in.
    const linkPage: CapturedPage = { ...EMPTY, url: safeUrl(pending.linkUrl) ?? '', status: 'link', windowId: null }
    return { page: linkPage, postUrl: null, postText: '' }
  }

  // Right-click "Save selection to Research Desk", or a normal toolbar click.
  const tab = pending?.tabId
    ? await chrome.tabs.get(pending.tabId).catch(() => undefined)
    : (await chrome.tabs.query({ active: true, currentWindow: true }))[0]
  const page = await readTab(tab)
  const selection = pending?.selectionText ?? ''
  if (selection) page.selectedText = selection // Chrome's own copy of the highlighted text

  // Only a single post's link is filled in, never a feed, profile or home page.
  if (page.status === 'social' && parseSocialUrl(page.url)?.isPost) return { page, postUrl: page.url, postText: selection }
  if (page.status === 'social') return { page, postUrl: await copiedPostLink(), postText: selection }
  return { page, postUrl: null, postText: '' }
}
