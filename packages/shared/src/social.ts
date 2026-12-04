// Works out the platform, account and (sometimes) the post format from a
// pasted social post link, using only the link itself. No network calls.
import type { Platform, PostFormat } from './constants.ts'
import { normalizeUrl, safeUrl } from './utils.ts'

// Which official public preview service (oEmbed) can add details, if any.
export type PreviewSource = 'youtube' | 'x' | 'tiktok' | null

export type SocialLink = {
  platform: Platform
  url: string
  isPost: boolean // false for feeds, profiles, search and other non-post pages
  account: string
  format: PostFormat | null
  previewSource: PreviewSource
}

// How to copy a single post's link on each platform (shown in the popup).
export const COPY_LINK_HELP: Record<Platform, string> = {
  LinkedIn: 'On the post, click ••• → Copy link to post.',
  X: "On the post, click the share icon → Copy link. Or right-click the post's time → Save link to Research Desk.",
  Instagram: 'On the post, click ••• → Copy link.',
  Facebook: "On the post, click ••• or Share → Copy link. Or right-click the post's date → Save link to Research Desk.",
  TikTok: 'On the video, click Share → Copy link.',
  YouTube: 'Under the video, click Share → Copy.',
  Threads: 'On the post, click the share icon → Copy link.',
}

// X pages that are not someone's account (so x.com/home is not "@home").
const X_RESERVED = new Set([
  'home', 'explore', 'notifications', 'messages', 'search', 'settings', 'compose', 'i', 'hashtag', 'lists',
  'bookmarks', 'communities', 'jobs', 'premium', 'login', 'logout', 'signup', 'tos', 'privacy',
])
const INSTAGRAM_RESERVED = new Set(['explore', 'direct', 'accounts', 'stories', 'reels', 'p', 'reel', 'tv'])
const FACEBOOK_RESERVED = new Set(['watch', 'reel', 'groups', 'events', 'marketplace', 'gaming', 'friends', 'notifications', 'messages', 'search', 'home.php', 'login', 'share', 'photo', 'photo.php', 'permalink.php', 'story.php'])

function matchesHost(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`)
}

// Reads "Name on LinkedIn: post text | 12 comments" style browser tab titles
// (the tab's title only, never the page). Returns empty strings if it doesn't match.
export function parseSocialTitle(title: string): { account: string; text: string } {
  const clean = title.replace(/^\(\d+\+?\)\s*/, '').trim() // "(3) " unread counter
  const match = /^(.{1,120}?) on (?:LinkedIn|Instagram|Facebook|Threads|TikTok|X)\s*:\s*["“]?(.*?)["”]?(?:\s+[|•]\s+[^|•]*)?$/s.exec(clean)
  if (!match) return { account: '', text: '' }
  return { account: match[1].trim(), text: (match[2] ?? '').trim().slice(0, 2000) }
}

export function parseSocialUrl(input: string): SocialLink | null {
  const url = safeUrl(normalizeUrl(input))
  if (!url) return null
  const parsed = new URL(url)
  const host = parsed.hostname.toLowerCase()
  const q = parsed.searchParams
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
  const post = (platform: Platform, account = '', format: PostFormat | null = null, previewSource: PreviewSource = null): SocialLink => ({
    platform,
    url,
    isPost: true,
    account,
    format,
    previewSource,
  })
  const page = (platform: Platform, account = ''): SocialLink => ({ platform, url, isPost: false, account, format: null, previewSource: null })

  // LinkedIn short links (lnkd.in/abc): treated as a LinkedIn post; details can't be read from them.
  if (matchesHost(host, 'lnkd.in')) return parts[0] ? post('LinkedIn') : null

  if (matchesHost(host, 'linkedin.com')) {
    // linkedin.com/posts/nasscom_some-text-activity-123  -> account "nasscom"
    // (links without a name start with "activity-": no account in the link)
    if (parts[0] === 'posts' && parts[1]) return post('LinkedIn', parts[1].startsWith('activity-') ? '' : parts[1].split('_')[0])
    if (parts[0] === 'feed' && parts[1] === 'update' && parts[2]) return post('LinkedIn')
    if (parts[0] === 'pulse' && parts[1]) return post('LinkedIn', '', 'Article')
    if (parts[0] === 'company' && parts[1]) return page('LinkedIn', parts[1])
    if (parts[0] === 'in' && parts[1]) return page('LinkedIn', parts[1])
    return page('LinkedIn') // feed, search, notifications…
  }

  if (matchesHost(host, 'x.com') || matchesHost(host, 'twitter.com')) {
    // x.com/nasscom/status/123 -> "@nasscom"
    if (parts[0] === 'i' && parts.includes('status')) return post('X', '', null, 'x')
    if (parts[1] === 'status' && parts[2] && !X_RESERVED.has(parts[0])) return post('X', `@${parts[0]}`, null, 'x')
    if (parts[0] && !X_RESERVED.has(parts[0])) return page('X', `@${parts[0]}`)
    return page('X') // home feed, explore, notifications…
  }

  if (matchesHost(host, 'instagram.com')) {
    const kinds = ['p', 'reel', 'reels', 'tv']
    let account = ''
    let k = 0
    // Newer links include the account: instagram.com/nasscom/p/ABC/
    if (parts.length >= 3 && !kinds.includes(parts[0]) && kinds.includes(parts[1])) {
      account = `@${parts[0]}`
      k = 1
    }
    const kind = parts[k]
    const code = parts[k + 1]
    if (code && (kind === 'reel' || kind === 'reels')) return post('Instagram', account, 'Reel / Short')
    if (code && kind === 'tv') return post('Instagram', account, 'Video')
    if (code && kind === 'p') return post('Instagram', account) // single image or carousel: user picks
    if (parts[0] && !INSTAGRAM_RESERVED.has(parts[0])) return page('Instagram', `@${parts[0]}`)
    return page('Instagram')
  }

  if (matchesHost(host, 'fb.watch')) return parts[0] ? post('Facebook', '', 'Video') : page('Facebook')
  if (matchesHost(host, 'facebook.com')) {
    const pageName = parts[0] && !FACEBOOK_RESERVED.has(parts[0]) && !parts[0].includes('.php') ? parts[0] : ''
    if (parts[0] === 'reel' && parts[1]) return post('Facebook', '', 'Reel / Short')
    if (parts[0] === 'watch' && q.get('v')) return post('Facebook', '', 'Video')
    if (parts[0] === 'share' && parts[1]) return post('Facebook', '', parts[1] === 'v' || parts[1] === 'r' ? 'Video' : null)
    if ((parts[0] === 'permalink.php' || parts[0] === 'story.php') && q.get('story_fbid')) return post('Facebook')
    if ((parts[0] === 'photo' || parts[0] === 'photo.php') && q.get('fbid')) return post('Facebook', '', 'Static image')
    if (parts[0] === 'groups' && parts[2] === 'posts' && parts[3]) return post('Facebook', parts[1])
    if (pageName && parts[1] === 'posts' && parts[2]) return post('Facebook', pageName)
    if (pageName && parts[1] === 'videos' && parts[2]) return post('Facebook', pageName, 'Video')
    return page('Facebook', pageName)
  }

  if (matchesHost(host, 'tiktok.com')) {
    if (host.startsWith('vm.') || host.startsWith('vt.')) return parts[0] ? post('TikTok', '', 'Video', 'tiktok') : page('TikTok')
    const account = parts[0]?.startsWith('@') ? parts[0] : ''
    if (account && parts[1] === 'photo' && parts[2]) return post('TikTok', account, 'Carousel', 'tiktok')
    if (account && parts[1] === 'video' && parts[2]) return post('TikTok', account, 'Video', 'tiktok')
    return page('TikTok', account)
  }

  if (matchesHost(host, 'youtu.be')) return parts[0] ? post('YouTube', '', 'Video', 'youtube') : page('YouTube')
  if (matchesHost(host, 'youtube.com')) {
    if (parts[0] === 'shorts' && parts[1]) return post('YouTube', '', 'Reel / Short', 'youtube')
    if (parts[0] === 'live' && parts[1]) return post('YouTube', '', 'Live', 'youtube')
    if (parts[0] === 'watch' && q.get('v')) return post('YouTube', '', 'Video', 'youtube')
    return page('YouTube', parts[0]?.startsWith('@') ? parts[0] : '')
  }

  if (matchesHost(host, 'threads.net') || matchesHost(host, 'threads.com')) {
    const account = parts[0]?.startsWith('@') ? parts[0] : ''
    if (account && parts[1] === 'post' && parts[2]) return post('Threads', account)
    return page('Threads', account)
  }

  return null
}
