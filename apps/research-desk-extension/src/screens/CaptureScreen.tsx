import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  DEFAULT_REFERENCE_TYPE,
  TABLES,
  domainFromUrl,
  friendlyDbError,
  isReferenceType,
  normalizeUrl,
  parseSocialTitle,
  parseSocialUrl,
  parseTags,
  referenceToRow,
  safeUrl,
  suggestTags,
  suggestType,
} from '@socialkit/shared'
import type { Client, PostFormat, ReferenceInput, SocialLink } from '@socialkit/shared'
import { Button, Field } from '@socialkit/ui'
import { startCapture } from '../capture/capturePage.ts'
import type { CapturedPage } from '../capture/capturePage.ts'
import { fetchPostPreview } from '../capture/postPreview.ts'
import { captureScreenshot } from '../capture/screenshot.ts'
import type { ScreenshotResult } from '../capture/screenshot.ts'
import { removeScreenshot, uploadScreenshot } from '../capture/uploadScreenshot.ts'
import { loadClients, loadRecentTags } from '../clients.ts'
import { DASHBOARD_URL } from '../config.ts'
import { supabase } from '../lib/supabase.ts'
import { SETTINGS, getSetting, setSetting } from '../storage.ts'
import { CommonFields } from './capture/CommonFields.tsx'
import { PostFields } from './capture/PostFields.tsx'
import type { PreviewState } from './capture/PostFields.tsx'

export type SavedSummary = { id: string; title: string; clientName: string; reference: ReferenceInput }

type Mode = 'page' | 'post'
type Errors = { title?: string; url?: string; postUrl?: string; clientId?: string }

const PAGE_NOTES: Record<CapturedPage['status'], string | null> = {
  full: null,
  basic: "Chrome didn't let the extension read this page, so only the title and link were captured.",
  social: null,
  link: 'Saving the link you right-clicked. Add a title so you can find it later.',
  unsupported:
    "This isn't a normal web page (for example a chrome:// page or the Chrome Web Store), so it can't be saved. Open the page you want to save, or paste a post link.",
  preview: 'Preview outside Chrome: showing a sample page.',
}

const EMPTY_DETAILS = { title: '', url: '', selectedText: '', description: '', author: '', siteName: '', ogType: '', keywords: [] }

export function CaptureScreen({ onSaved }: { onSaved: (saved: SavedSummary) => void }) {
  const [page, setPage] = useState<CapturedPage | null>(null)
  const [mode, setMode] = useState<Mode>('post')

  // "This page" (articles and other web pages)
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [selectedText, setSelectedText] = useState('')
  const [pageType, setPageType] = useState<string>(DEFAULT_REFERENCE_TYPE)

  // "Paste a post link" (social posts)
  const [postUrl, setPostUrl] = useState('')
  const [link, setLink] = useState<SocialLink | null>(null)
  // Set when the pasted link is a feed, profile or home page instead of a single post.
  const [notPost, setNotPost] = useState<SocialLink | null>(null)
  // A post link you just copied (offered on non-social pages).
  const [copiedPostUrl, setCopiedPostUrl] = useState<string | null>(null)
  // The social platform open in the tab (to show how to copy a post's link there).
  const [helpPlatform, setHelpPlatform] = useState<SocialLink['platform'] | null>(null)
  const [preview, setPreview] = useState<PreviewState>({ status: 'idle' })
  const [account, setAccount] = useState('')
  const [format, setFormat] = useState<PostFormat | ''>('')
  const [postTitle, setPostTitle] = useState('')
  const [postText, setPostText] = useState('')
  const [postType, setPostType] = useState<string>(DEFAULT_REFERENCE_TYPE)
  const previewRequest = useRef(0)

  // Shared by both
  const [clients, setClients] = useState<Client[] | null>(null) // null while loading
  const [clientsError, setClientsError] = useState<string | null>(null)
  const [knownTags, setKnownTags] = useState<string[]>([])
  const [clientId, setClientId] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [screenshot, setScreenshot] = useState<ScreenshotResult | 'loading' | null>(null)
  const [tags, setTags] = useState('')
  const [why, setWhy] = useState('')
  const [errors, setErrors] = useState<Errors>({})

  const applyPostUrl = (value: string, fallbackTitle = '') => {
    setPostUrl(value)
    const found = parseSocialUrl(value)
    const parsed = found?.isPost ? found : null
    setNotPost(found && !found.isPost ? found : null)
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
    // Your clients from the database, preselecting the last one you saved to.
    loadRecentTags().then((tags) => {
      if (!cancelled) setKnownTags(tags)
    })
    Promise.all([loadClients(), getSetting(SETTINGS.lastClient)]).then(([loaded, last]) => {
      if (cancelled) return
      setClients(loaded.clients)
      setClientsError(loaded.error)
      if (last && loaded.clients.some((c) => c.id === last)) setClientId((current) => current || last)
    })
    startCapture().then(({ page: captured, postUrl: startPostUrl, postText: startPostText, copiedPostUrl: copied }) => {
      if (cancelled) return
      setPage(captured)
      setTitle(captured.title)
      setUrl(captured.url)
      setSelectedText(captured.selectedText)
      setPageType((current) => suggestType(captured) ?? current)
      const onSocial = parseSocialUrl(captured.url)
      setHelpPlatform(onSocial?.platform ?? null)
      setCopiedPostUrl(copied)
      // Articles and other web pages open "This page"; social sites stay on "Paste a post link".
      if (!startPostUrl && (captured.status === 'full' || captured.status === 'basic' || captured.status === 'link' || captured.status === 'preview')) setMode('page')
      if (startPostUrl) {
        // A social post (the page you are on, or a link you right-clicked):
        // switch to post mode with the link filled in.
        setMode('post')
        const onThatPost = startPostUrl === captured.url
        const tabTitle = onThatPost ? captured.title.replace(/^\(\d+\+?\)\s*/, '') : ''
        applyPostUrl(startPostUrl, tabTitle)
        // On the post's own page, the tab title often says who posted and how it starts.
        const fromTitle = onThatPost ? parseSocialTitle(captured.title) : { account: '', text: '' }
        if (fromTitle.account) {
          setAccount((current) => current || fromTitle.account)
          setPostTitle(`${fromTitle.account}: ${fromTitle.text || 'post'}`.slice(0, 160))
        }
        if (startPostText || fromTitle.text) setPostText(startPostText || fromTitle.text)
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
  const postSuggestions = suggestTags({ ...EMPTY_DETAILS, url: link?.url ?? '', title: postTitle, selectedText: postText }, knownTags)
  // Your own tags are preferred when they match the page.
  const pageSuggestions = suggestTags(page, knownTags)
  const canSave = mode === 'post' ? postUrl.trim() !== '' && !notPost : pageReadable
  // A screenshot only makes sense for the page that is open in front of you:
  // the article ("This page"), or the social site where the post is on screen
  // ("Paste a post link": a picture of the post keeps who posted it, the image
  // and the reactions, without reading the page).
  const canScreenshot =
    mode === 'page'
      ? page.status === 'full' || page.status === 'basic' || page.status === 'preview'
      : canSave && page.status === 'social'

  const toggleScreenshot = async (checked: boolean) => {
    if (!checked) {
      setScreenshot(null)
      return
    }
    setScreenshot('loading')
    setScreenshot(await captureScreenshot(page.windowId))
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!canSave || saving) return
    const next: Errors = {}
    const client = clients?.find((c) => c.id === clientId)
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
          screenshotPath: null,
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
          screenshotPath: null,
          source: 'extension',
        }
      }
    }

    setErrors(next)
    if (!client || !reference || Object.keys(next).length > 0) return
    void setSetting(SETTINGS.lastClient, client.id)
    setSaving(true)
    setSaveError(null)

    // 1. Upload the screenshot (if you ticked it) to your private folder.
    let screenshotPath: string | null = null
    if (canScreenshot && screenshot && screenshot !== 'loading' && screenshot.ok) {
      const uploaded = await uploadScreenshot(screenshot.dataUrl)
      if ('error' in uploaded) {
        setSaving(false)
        setSaveError(`${uploaded.error} Untick the screenshot to save without it.`)
        return
      }
      screenshotPath = uploaded.path
    }

    // 2. Save the reference to your account.
    const input: ReferenceInput = { ...reference, clientId: client.id, screenshotPath }
    const { data, error } = await supabase.from(TABLES.references).insert(referenceToRow(input)).select('id').single()
    setSaving(false)
    if (error || !data) {
      if (screenshotPath) void removeScreenshot(screenshotPath) // don't leave an orphan file
      setSaveError(friendlyDbError(error))
      return
    }
    if (mode === 'post') void setSetting(SETTINGS.lastSavedPost, reference.url)
    onSaved({ id: (data as { id: string }).id, title: reference.title, clientName: client.name, reference: input })
  }

  const note = PAGE_NOTES[page.status]
  const domain = domainFromUrl(url)

  return (
    <form className="popup__form" onSubmit={onSubmit} noValidate>
      <div className="popup__tabs" role="group" aria-label="What are you saving?">
        <button type="button" aria-pressed={mode === 'post'} onClick={() => setMode('post')}>
          Paste a post link
        </button>
        <button type="button" aria-pressed={mode === 'page'} onClick={() => setMode('page')}>
          This page
        </button>
      </div>

      <div className="popup__body">
        {mode === 'page' ? (
          <>
            {copiedPostUrl ? (
              <div className="popup__notice popup__copied">
                <span>
                  You copied a {parseSocialUrl(copiedPostUrl)?.platform} post link.
                </span>
                <button
                  type="button"
                  className="popup__link-button popup__copied-use"
                  onClick={() => {
                    setMode('post')
                    applyPostUrl(copiedPostUrl)
                    setCopiedPostUrl(null)
                  }}
                >
                  Save that post instead
                </button>
              </div>
            ) : null}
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
            notPost={notPost}
            helpPlatform={helpPlatform}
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

        {canSave && clientsError ? (
          <p className="popup__notice popup__notice--warn" role="alert">
            Couldn't load your clients: {clientsError}
          </p>
        ) : null}
        {canSave && clients !== null && clients.length === 0 && !clientsError ? (
          <p className="popup__notice popup__notice--warn">
            You have no clients yet.{' '}
            <a href={`${DASHBOARD_URL}/clients?add=1`} target="_blank" rel="noopener noreferrer">
              Add one on the dashboard ↗
            </a>
          </p>
        ) : null}
        {canSave ? (
          <CommonFields
            clients={clients ?? []}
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

        {canScreenshot ? (
          <div className="popup__shot">
            <label className="popup__check">
              <input type="checkbox" checked={screenshot !== null} onChange={(e) => void toggleScreenshot(e.target.checked)} />{' '}
              {mode === 'post' ? 'Attach a screenshot of the post' : 'Attach a screenshot of the visible page'}
            </label>
            {mode === 'post' && screenshot === null ? (
              <p className="popup__hint">Captures what's on screen now, so scroll the post fully into view first.</p>
            ) : null}
            {screenshot === 'loading' ? <p className="popup__text">Taking screenshot…</p> : null}
            {screenshot && screenshot !== 'loading' && screenshot.ok ? (
              <div className="popup__shot-preview">
                <img src={screenshot.dataUrl} alt="Screenshot of the visible page" />
                <p className="popup__text">
                  {Math.max(1, Math.round(screenshot.bytes / 1024))} KB. Saved privately with this reference.
                </p>
              </div>
            ) : null}
            {screenshot && screenshot !== 'loading' && !screenshot.ok ? (
              <p className="popup__notice popup__notice--warn" role="alert">
                Couldn't take a screenshot: {screenshot.error}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      <footer className="popup__footer">
        {saveError ? (
          <p className="popup__notice popup__notice--warn popup__save-error" role="alert">
            Not saved: {saveError}
          </p>
        ) : null}
        <Button type="submit" variant="primary" className="popup__full" disabled={!canSave || saving || clients === null}>
          {saving ? 'Saving…' : mode === 'post' ? 'Save post' : 'Save reference'}
        </Button>
      </footer>
    </form>
  )
}
