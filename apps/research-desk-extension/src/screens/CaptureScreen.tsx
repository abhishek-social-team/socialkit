import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  DEFAULT_REFERENCE_TYPE,
  domainFromUrl,
  isReferenceType,
  normalizeUrl,
  parseSocialUrl,
  parseTags,
  safeUrl,
  suggestTags,
  suggestType,
} from '@socialkit/shared'
import type { PostFormat, ReferenceInput, SocialLink } from '@socialkit/shared'
import { Button, Field } from '@socialkit/ui'
import { captureCurrentPage } from '../capture/capturePage.ts'
import type { CapturedPage } from '../capture/capturePage.ts'
import { fetchPostPreview } from '../capture/postPreview.ts'
import { CLIENTS } from '../clients.ts'
import { CommonFields } from './capture/CommonFields.tsx'
import { PostFields } from './capture/PostFields.tsx'
import type { PreviewState } from './capture/PostFields.tsx'

export type SavedSummary = { title: string; clientName: string; reference: ReferenceInput }

type Mode = 'page' | 'post'
type Errors = { title?: string; url?: string; postUrl?: string; clientId?: string }

// Remembers the last client you saved to, so repeat saves are one click.
const LAST_CLIENT_KEY = 'research-desk:last-client'

const PAGE_NOTES: Record<CapturedPage['status'], string | null> = {
  full: null,
  basic: "Chrome didn't let the extension read this page, so only the title and link were captured.",
  social: null,
  unsupported:
    "This isn't a normal web page (for example a chrome:// page or the Chrome Web Store), so it can't be saved. Open the page you want to save, or paste a post link.",
  preview: 'Preview outside Chrome: showing a sample page.',
}

const EMPTY_DETAILS = { title: '', url: '', selectedText: '', description: '', author: '', siteName: '', ogType: '', keywords: [] }

export function CaptureScreen({ onSaved }: { onSaved: (saved: SavedSummary) => void }) {
  const [page, setPage] = useState<CapturedPage | null>(null)
  const [mode, setMode] = useState<Mode>('page')

  // "This page" (articles and other web pages)
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [selectedText, setSelectedText] = useState('')
  const [pageType, setPageType] = useState<string>(DEFAULT_REFERENCE_TYPE)
  const [pageSuggestions, setPageSuggestions] = useState<string[]>([])

  // "Paste a post link" (social posts)
  const [postUrl, setPostUrl] = useState('')
  const [link, setLink] = useState<SocialLink | null>(null)
  const [preview, setPreview] = useState<PreviewState>({ status: 'idle' })
  const [account, setAccount] = useState('')
  const [format, setFormat] = useState<PostFormat | ''>('')
  const [postTitle, setPostTitle] = useState('')
  const [postText, setPostText] = useState('')
  const [postType, setPostType] = useState<string>(DEFAULT_REFERENCE_TYPE)
  const previewRequest = useRef(0)

  // Shared by both
  const [clientId, setClientId] = useState(() => {
    const last = localStorage.getItem(LAST_CLIENT_KEY) ?? ''
    return CLIENTS.some((c) => c.id === last) ? last : ''
  })
  const [tags, setTags] = useState('')
  const [why, setWhy] = useState('')
  const [errors, setErrors] = useState<Errors>({})

  const applyPostUrl = (value: string, fallbackTitle = '') => {
    setPostUrl(value)
    const parsed = parseSocialUrl(value)
    if (parsed && parsed.url === link?.url) return // same post, keep the user's edits
    setLink(parsed)
    setAccount(parsed?.account ?? '')
    setFormat(parsed?.format ?? '')
    setPostTitle(fallbackTitle)
    setPostText('')
    const requestId = ++previewRequest.current
    if (!parsed?.previewSource) {
      setPreview({ status: parsed ? 'none' : 'idle' })
      return
    }
    setPreview({ status: 'loading' })
    fetchPostPreview(parsed).then((result) => {
      if (requestId !== previewRequest.current) return // a newer link was pasted
      if (!result) {
        setPreview({ status: 'none' })
        return
      }
      if (result.title) setPostTitle(result.title)
      if (result.account) setAccount((current) => current || result.account)
      if (result.text) setPostText((current) => current || result.text)
      setPreview({ status: 'done', thumbnailUrl: result.thumbnailUrl })
    })
  }

  // Read the current tab once, when the popup opens.
  useEffect(() => {
    let cancelled = false
    captureCurrentPage().then((captured) => {
      if (cancelled) return
      setPage(captured)
      setTitle(captured.title)
      setUrl(captured.url)
      setSelectedText(captured.selectedText)
      setPageType((current) => suggestType(captured) ?? current)
      setPageSuggestions(suggestTags(captured))
      if (captured.status === 'social') {
        // You are on a social post: switch to post mode with its link filled in.
        setMode('post')
        applyPostUrl(captured.url, captured.title.replace(/^\(\d+\)\s*/, ''))
      }
    })
    return () => {
      cancelled = true
    }
    // Runs once, when the popup opens (applyPostUrl is intentionally not a dependency).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!page) {
    return (
      <div className="popup__body popup__body--roomy popup__center" role="status">
        <p className="popup__text">Reading this page…</p>
      </div>
    )
  }

  const pageReadable = page.status !== 'unsupported'
  const autoTitle = link ? `${link.platform} post${account.trim() ? ` by ${account.trim()}` : ''}` : 'Saved post'
  const postSuggestions = suggestTags({ ...EMPTY_DETAILS, url: link?.url ?? '', title: postTitle, selectedText: postText })
  const canSave = mode === 'post' ? postUrl.trim() !== '' : pageReadable

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!canSave) return
    const next: Errors = {}
    const client = CLIENTS.find((c) => c.id === clientId)
    if (!client) next.clientId = 'Choose a client.'

    let reference: Omit<ReferenceInput, 'clientId'> | null = null
    if (mode === 'page') {
      const cleanUrl = safeUrl(normalizeUrl(url))
      if (!title.trim()) next.title = 'Add a title.'
      if (!cleanUrl) next.url = 'Enter a web address starting with https://'
      if (cleanUrl) {
        reference = {
          title: title.trim(),
          url: cleanUrl,
          type: isReferenceType(pageType) ? pageType : DEFAULT_REFERENCE_TYPE,
          tags: parseTags(tags),
          why: why.trim(),
          selectedText: selectedText.trim(),
          author: page.author,
          platform: '',
          account: '',
          postFormat: '',
          screenshotUrl: null,
          source: 'extension',
        }
      }
    } else {
      const cleanUrl = link?.url ?? safeUrl(normalizeUrl(postUrl))
      if (!cleanUrl) next.postUrl = 'Paste a link to a post, for example https://www.linkedin.com/posts/…'
      if (cleanUrl) {
        reference = {
          title: postTitle.trim() || autoTitle,
          url: cleanUrl,
          type: isReferenceType(postType) ? postType : DEFAULT_REFERENCE_TYPE,
          tags: parseTags(tags),
          why: why.trim(),
          selectedText: postText.trim(),
          author: '',
          platform: link?.platform ?? '',
          account: account.trim(),
          postFormat: format,
          screenshotUrl: null,
          source: 'extension',
        }
      }
    }

    setErrors(next)
    if (!client || !reference || Object.keys(next).length > 0) return
    localStorage.setItem(LAST_CLIENT_KEY, client.id)
    // Phase 4: save `reference` to Supabase here.
    onSaved({ title: reference.title, clientName: client.name, reference: { ...reference, clientId: client.id } })
  }

  const note = PAGE_NOTES[page.status]
  const domain = domainFromUrl(url)

  return (
    <form className="popup__form" onSubmit={onSubmit} noValidate>
      <div className="popup__tabs" role="group" aria-label="What are you saving?">
        <button type="button" aria-pressed={mode === 'page'} onClick={() => setMode('page')}>
          This page
        </button>
        <button type="button" aria-pressed={mode === 'post'} onClick={() => setMode('post')}>
          Paste a post link
        </button>
      </div>

      <div className="popup__body">
        {mode === 'page' ? (
          <>
            {domain ? (
              <p className="popup__source" title={url}>
                <span className="popup__favicon" aria-hidden="true" />
                <span className="popup__source-text">
                  {domain}
                  {page.author ? ` · ${page.author}` : ''}
                </span>
              </p>
            ) : null}
            {note ? <p className={pageReadable ? 'popup__notice' : 'popup__notice popup__notice--warn'}>{note}</p> : null}
            {page.status === 'social' ? (
              <p className="popup__notice">
                This is a social post. Use <strong>Paste a post link</strong> to save it with its account and format.
              </p>
            ) : null}
            <Field label="Title" htmlFor="page-title" error={errors.title}>
              <input id="page-title" className="sk-input sk-input--compact" value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={errors.title ? true : undefined} disabled={!pageReadable} />
            </Field>
            <Field label="URL" htmlFor="page-url" error={errors.url}>
              <input id="page-url" className="sk-input sk-input--compact popup__url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} aria-invalid={errors.url ? true : undefined} disabled={!pageReadable} />
            </Field>
            <Field label="Selected text" htmlFor="page-quote" hint={selectedText || !pageReadable ? undefined : 'Tip: highlight text on the page before clicking the icon.'}>
              <textarea id="page-quote" className="sk-input sk-input--compact popup__quote" rows={2} value={selectedText} onChange={(e) => setSelectedText(e.target.value)} disabled={!pageReadable} />
            </Field>
          </>
        ) : (
          <PostFields
            postUrl={postUrl}
            onPostUrlChange={(value) => applyPostUrl(value)}
            postUrlError={errors.postUrl}
            link={link}
            preview={preview}
            account={account}
            onAccountChange={setAccount}
            format={format}
            onFormatChange={setFormat}
            postText={postText}
            onPostTextChange={setPostText}
            postTitle={postTitle}
            onPostTitleChange={setPostTitle}
            autoTitle={autoTitle}
          />
        )}

        {canSave ? (
          <CommonFields
            idPrefix={mode}
            clientId={clientId}
            onClientChange={setClientId}
            clientError={errors.clientId}
            type={mode === 'page' ? pageType : postType}
            onTypeChange={mode === 'page' ? setPageType : setPostType}
            tags={tags}
            onTagsChange={setTags}
            suggestions={mode === 'page' ? pageSuggestions : postSuggestions}
            why={why}
            onWhyChange={setWhy}
            whyPlaceholder={mode === 'page' ? 'e.g. Useful stat for the Mastek pitch' : 'e.g. Strong hook, try this format for Nasscom'}
          />
        ) : null}

        {mode === 'page' && pageReadable ? (
          <label className="popup__check">
            <input type="checkbox" disabled /> Attach a screenshot of the visible page <span className="popup__soon">(coming soon)</span>
          </label>
        ) : null}
      </div>

      <footer className="popup__footer">
        <Button type="submit" variant="primary" className="popup__full" disabled={!canSave}>
          {mode === 'post' ? 'Save post' : 'Save reference'}
        </Button>
      </footer>
    </form>
  )
}
