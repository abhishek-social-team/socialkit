// This function is injected into the page the user is on, ONLY after they click
// the toolbar icon (activeTab). It reads public page information and the user's
// highlighted text. It does not read cookies, form fields, history or anything else.
//
// Chrome copies the function into the page on its own, so it must not use
// anything from outside its own body (no imports, no outside variables).

export type ExtractedPage = {
  title: string
  selectedText: string
  description: string
  author: string
  siteName: string
  ogType: string
  keywords: string[]
}

export function extractPage(): ExtractedPage {
  const meta = (selector: string): string => document.querySelector<HTMLMetaElement>(selector)?.content?.trim() ?? ''
  const metaAll = (selector: string): string[] =>
    Array.from(document.querySelectorAll<HTMLMetaElement>(selector))
      .map((m) => m.content.trim())
      .filter(Boolean)

  const keywords: string[] = []
  const addKeywords = (value: unknown): void => {
    if (typeof value === 'string') keywords.push(...value.split(','))
    else if (Array.isArray(value)) value.forEach(addKeywords)
  }
  addKeywords(meta('meta[name="keywords"]'))
  addKeywords(meta('meta[name="news_keywords"]'))
  addKeywords(metaAll('meta[property="article:tag"]'))

  // Many news sites and blogs describe articles in "JSON-LD" blocks.
  let structuredAuthor = ''
  const blocks = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).slice(0, 10)
  for (const block of blocks) {
    try {
      const data = JSON.parse(block.textContent ?? '')
      const items: unknown[] = Array.isArray(data) ? data : Array.isArray(data?.['@graph']) ? data['@graph'] : [data]
      for (const item of items) {
        if (!item || typeof item !== 'object') continue
        const record = item as Record<string, unknown>
        addKeywords(record.keywords)
        if (!structuredAuthor) {
          const author = Array.isArray(record.author) ? record.author[0] : record.author
          if (author && typeof author === 'object' && typeof (author as Record<string, unknown>).name === 'string') {
            structuredAuthor = (author as Record<string, string>).name
          }
        }
      }
    } catch {
      // Ignore blocks that are not valid JSON.
    }
  }

  const metaAuthor = meta('meta[name="author"]')
  const articleAuthor = meta('meta[property="article:author"]')
  const author = metaAuthor || structuredAuthor || (articleAuthor.startsWith('http') ? '' : articleAuthor)
  const selectedText = (window.getSelection()?.toString() ?? '').replace(/\s+/g, ' ').trim()

  return {
    title: (meta('meta[property="og:title"]') || document.title).slice(0, 300),
    selectedText: selectedText.slice(0, 2000),
    description: (meta('meta[name="description"]') || meta('meta[property="og:description"]')).slice(0, 500),
    author: author.slice(0, 120),
    siteName: meta('meta[property="og:site_name"]').slice(0, 120),
    ogType: meta('meta[property="og:type"]').toLowerCase(),
    keywords: keywords.map((k) => k.trim()).filter(Boolean).slice(0, 40),
  }
}
