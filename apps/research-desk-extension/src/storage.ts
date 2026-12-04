// Small settings the extension remembers (signed in, last client used).
// Stored in chrome.storage.local, which belongs to the extension only.
// Falls back to localStorage when the popup runs outside Chrome (dev preview).

const hasChromeStorage = () => typeof chrome !== 'undefined' && Boolean(chrome.storage?.local)

export async function getSetting(key: string): Promise<string | null> {
  if (!hasChromeStorage()) return localStorage.getItem(key)
  const result = await chrome.storage.local.get(key)
  const value = result[key]
  return typeof value === 'string' ? value : null
}

export async function setSetting(key: string, value: string): Promise<void> {
  if (!hasChromeStorage()) {
    localStorage.setItem(key, value)
    return
  }
  await chrome.storage.local.set({ [key]: value })
}

export async function removeSetting(key: string): Promise<void> {
  if (!hasChromeStorage()) {
    localStorage.removeItem(key)
    return
  }
  await chrome.storage.local.remove(key)
}

export const SETTINGS = {
  signedIn: 'research-desk:preview-signed-in',
  lastClient: 'research-desk:last-client',
  lastSavedPost: 'research-desk:last-saved-post',
} as const
