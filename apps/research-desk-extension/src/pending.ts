// A right-click "Save … to Research Desk" hands its details to the popup through
// chrome.storage.session (memory only, cleared when Chrome closes).

export type PendingCapture = {
  kind: 'selection' | 'link'
  selectionText: string
  linkUrl: string
  pageUrl: string
  pageTitle: string
  tabId: number | null
  windowId: number | null
  createdAt: number
}

export const PENDING_KEY = 'research-desk:pending-capture'
const MAX_AGE_MS = 60_000

// Returns the pending right-click capture (if recent) and clears it.
export async function takePendingCapture(): Promise<PendingCapture | null> {
  if (typeof chrome === 'undefined' || !chrome.storage?.session) return null
  const result = await chrome.storage.session.get(PENDING_KEY)
  const pending = result[PENDING_KEY] as PendingCapture | undefined
  if (!pending) return null
  await chrome.storage.session.remove(PENDING_KEY)
  return Date.now() - pending.createdAt < MAX_AGE_MS ? pending : null
}
