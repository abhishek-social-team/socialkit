import { safeUrl } from '@socialkit/shared'
import type { SocialLink } from '@socialkit/shared'

// Details from a platform's official public preview service (oEmbed), the same
// service Slack and others use for link previews. Only YouTube, X and TikTok
// offer one without a developer account. Sent without cookies (credentials:
// 'omit'), so it never uses the user's logged-in session.
export type PostPreview = {
  title: string
  account: string
  text: string
  thumbnailUrl: string | null
}

const ENDPOINTS: Record<NonNullable<SocialLink['previewSource']>, (url: string) => string> = {
  youtube: (url) => `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`,
  x: (url) => `https://publish.twitter.com/oembed?omit_script=1&dnt=true&url=${encodeURIComponent(url)}`,
  tiktok: (url) => `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`,
}

function text(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export async function fetchPostPreview(link: SocialLink): Promise<PostPreview | null> {
  if (!link.previewSource || typeof fetch === 'undefined') return null
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 6000)
  try {
    const response = await fetch(ENDPOINTS[link.previewSource](link.url), { signal: controller.signal, credentials: 'omit' })
    if (!response.ok) return null
    const data: unknown = await response.json()
    if (!data || typeof data !== 'object') return null
    const d = data as Record<string, unknown>

    // X sends the post as a small HTML snippet. DOMParser reads it as inert
    // text (no scripts run, nothing is added to the popup).
    let postText = ''
    if (link.previewSource === 'x' && typeof d.html === 'string') {
      const doc = new DOMParser().parseFromString(d.html, 'text/html')
      postText = doc.querySelector('blockquote p')?.textContent?.trim() ?? ''
    }
    const thumbnail = text(d.thumbnail_url, 2000)
    return {
      title: text(d.title, 300),
      account: text(d.author_name, 120),
      text: postText.slice(0, 2000),
      thumbnailUrl: thumbnail ? safeUrl(thumbnail) : null,
    }
  } catch {
    return null // offline, blocked, deleted post or slow answer: the link details still work
  } finally {
    clearTimeout(timer)
  }
}
