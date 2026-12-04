// Works out the platform, account and (sometimes) the post format from a
// pasted social post link, using only the link itself. No network calls.
import type { Platform, PostFormat } from './constants.ts'
import { normalizeUrl, safeUrl } from './utils.ts'

// Which official public preview service (oEmbed) can add details, if any.
export type PreviewSource = 'youtube' | 'x' | 'tiktok' | null

export type SocialLink = {
  platform: Platform
  url: string
  account: string
  format: PostFormat | null
  previewSource: PreviewSource
}

function matchesHost(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`)
}

export function parseSocialUrl(input: string): SocialLink | null {
  const url = safeUrl(normalizeUrl(input))
  if (!url) return null
  const parsed = new URL(url)
  const host = parsed.hostname.toLowerCase()
  const parts = parsed.pathname
    .split('/')
    .filter(Boolean)
    .map((p) => {
      try {
        return decodeURIComponent(p)
      } catch {
        return p
      }
    })
  const link = (platform: Platform, account = '', format: PostFormat | null = null, previewSource: PreviewSource = null): SocialLink => ({
    platform,
    url,
    account,
    format,
    previewSource,
  })

  if (matchesHost(host, 'linkedin.com')) {
    // linkedin.com/posts/nasscom_some-text-activity-123  -> account "nasscom"
    if (parts[0] === 'posts' && parts[1]) return link('LinkedIn', parts[1].split('_')[0])
    if (parts[0] === 'pulse') return link('LinkedIn', '', 'Article')
    if (parts[0] === 'company' && parts[1] && parts[2] === 'posts') return link('LinkedIn', parts[1])
    return link('LinkedIn')
  }

  if (matchesHost(host, 'x.com') || matchesHost(host, 'twitter.com')) {
    // x.com/nasscom/status/123 -> "@nasscom"
    if (parts[1] === 'status' && parts[0] !== 'i') return link('X', `@${parts[0]}`, null, 'x')
    if (parts[0] === 'i' && parts.includes('status')) return link('X', '', null, 'x')
    return link('X', parts[0] ? `@${parts[0]}` : '')
  }

  if (matchesHost(host, 'instagram.com')) {
    const kinds = ['p', 'reel', 'reels', 'tv']
    let account = ''
    let kindIndex = 0
    // Newer links include the account: instagram.com/nasscom/p/ABC/
    if (parts.length >= 2 && !kinds.includes(parts[0]) && kinds.includes(parts[1])) {
      account = `@${parts[0]}`
      kindIndex = 1
    }
    const kind = parts[kindIndex]
    if (kind === 'reel' || kind === 'reels') return link('Instagram', account, 'Reel / Short')
    if (kind === 'tv') return link('Instagram', account, 'Video')
    if (kind === 'p') return link('Instagram', account) // a single image or a carousel: user picks
    return link('Instagram', parts[0] ? `@${parts[0]}` : '')
  }

  if (matchesHost(host, 'fb.watch')) return link('Facebook', '', 'Video')
  if (matchesHost(host, 'facebook.com')) {
    if (parts[0] === 'reel') return link('Facebook', '', 'Reel / Short')
    if (parts[0] === 'watch') return link('Facebook', '', 'Video')
    const page = parts[0] && !parts[0].includes('.php') ? parts[0] : ''
    if (parts.includes('videos')) return link('Facebook', page, 'Video')
    return link('Facebook', page)
  }

  if (matchesHost(host, 'tiktok.com')) {
    const account = parts[0]?.startsWith('@') ? parts[0] : ''
    if (parts[1] === 'photo') return link('TikTok', account, 'Carousel', 'tiktok')
    return link('TikTok', account, 'Video', 'tiktok')
  }

  if (matchesHost(host, 'youtu.be')) return link('YouTube', '', 'Video', 'youtube')
  if (matchesHost(host, 'youtube.com')) {
    if (parts[0] === 'shorts') return link('YouTube', '', 'Reel / Short', 'youtube')
    if (parts[0] === 'live') return link('YouTube', '', 'Live', 'youtube')
    if (parts[0] === 'watch') return link('YouTube', '', 'Video', 'youtube')
    return link('YouTube', parts[0]?.startsWith('@') ? parts[0] : '')
  }

  if (matchesHost(host, 'threads.net') || matchesHost(host, 'threads.com')) {
    return link('Threads', parts[0]?.startsWith('@') ? parts[0] : '')
  }

  return null
}
