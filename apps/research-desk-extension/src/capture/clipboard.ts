import { parseSocialUrl } from '@socialkit/shared'

// Reads the clipboard once, when the popup opens (needs the clipboardRead
// permission). Only a single social post link is used; any other text is
// ignored and never stored.

const MAX_LENGTH = 2000

// Method 1: a hidden text box + the browser's paste command. Works in extension
// pages with clipboardRead, even before the popup has keyboard focus.
function readWithPasteCommand(): string {
  const box = document.createElement('textarea')
  box.setAttribute('aria-hidden', 'true')
  box.style.position = 'fixed'
  box.style.opacity = '0'
  box.style.pointerEvents = 'none'
  document.body.appendChild(box)
  try {
    box.focus()
    return document.execCommand('paste') ? box.value : ''
  } catch {
    return ''
  } finally {
    box.remove()
  }
}

// Method 2: the newer Clipboard API (needs the popup to be focused).
async function readWithClipboardApi(): Promise<string> {
  try {
    return await navigator.clipboard.readText()
  } catch {
    return ''
  }
}

export async function readCopiedPostLink(): Promise<string | null> {
  if (typeof document === 'undefined') return null
  const text = (readWithPasteCommand() || (await readWithClipboardApi())).trim()
  if (!text || text.length > MAX_LENGTH || /\s/.test(text)) return null
  return parseSocialUrl(text)?.isPost ? text : null
}
