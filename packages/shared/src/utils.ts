// Small helpers shared by the dashboard and the extension.

export function createId(): string {
  return crypto.randomUUID()
}

// Returns the URL only if it is a normal web link (http or https).
// Anything else (for example "javascript:") is rejected, so it can never be
// rendered as a clickable link.
export function safeUrl(url: string): string | null {
  try {
    const parsed = new URL(url.trim())
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : null
  } catch {
    return null
  }
}

// Adds https:// when the user typed something like "example.com".
export function normalizeUrl(input: string): string {
  const value = input.trim()
  if (!value) return ''
  return /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`
}

export function domainFromUrl(url: string): string {
  const safe = safeUrl(url)
  return safe ? new URL(safe).hostname.replace(/^www\./, '') : ''
}

// "#Reels, how-to , reels" -> ["reels", "how-to"]
export function parseTags(input: string): string[] {
  const tags = input
    .split(',')
    .map((tag) => tag.trim().replace(/^#+/, '').toLowerCase())
    .filter(Boolean)
  return [...new Set(tags)]
}

export function formatTags(tags: string[]): string {
  return tags.map((tag) => `#${tag}`).join(' ')
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
