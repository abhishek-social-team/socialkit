import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import {
  DEFAULT_REFERENCE_TYPE,
  PLATFORMS,
  POST_FORMATS,
  formatTags,
  isPlatform,
  isPostFormat,
  isReferenceType,
  normalizeUrl,
  parseSocialUrl,
  parseTags,
  safeUrl,
} from '@socialkit/shared'
import type { ReferenceInput } from '@socialkit/shared'
import { Button, EmptyState, Field, TypeOptions, buttonClass } from '@socialkit/ui'
import { useData } from '../data/DataContext.ts'

type FormState = {
  title: string
  url: string
  clientId: string
  type: string
  tags: string
  why: string
  selectedText: string
  author: string
  platform: string
  account: string
  postFormat: string
}
type FormErrors = Partial<Record<'title' | 'url' | 'clientId', string>>

// Used for both "New reference" (/new) and "Edit" (/references/:refId/edit).
export function ReferenceFormPage() {
  const { refId } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { clients, references, addReference, updateReference } = useData()
  const existing = refId ? references.find((r) => r.id === refId) : undefined

  const [form, setForm] = useState<FormState>(() => ({
    title: existing?.title ?? '',
    url: existing?.url ?? '',
    clientId: existing?.clientId ?? params.get('client') ?? (clients.length === 1 ? clients[0].id : ''),
    type: existing?.type ?? DEFAULT_REFERENCE_TYPE,
    tags: existing ? existing.tags.join(', ') : '',
    why: existing?.why ?? '',
    selectedText: existing?.selectedText ?? '',
    author: existing?.author ?? '',
    platform: existing?.platform ?? '',
    account: existing?.account ?? '',
    postFormat: existing?.postFormat ?? '',
  }))
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)

  if (refId && !existing) return <Navigate to="/" replace />
  if (clients.length === 0) {
    return (
      <div className="page">
        <EmptyState
          title="Add a client first"
          action={
            <Link to="/clients?add=1" className={buttonClass('primary')}>
              Add client
            </Link>
          }
        >
          Every reference belongs to a client.
        </EmptyState>
      </div>
    )
  }

  const set = (key: keyof FormState) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  // Pasting a social post link fills platform, account and format (if still empty).
  const onUrlChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    const found = parseSocialUrl(value)
    const social = found?.isPost ? found : null // feeds and profiles are not posts
    setForm((f) => ({
      ...f,
      url: value,
      platform: f.platform || social?.platform || '',
      account: f.account || social?.account || '',
      postFormat: f.postFormat || social?.format || '',
    }))
  }

  const knownTags = [...new Set(references.flatMap((r) => r.tags))].sort().slice(0, 12)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const next: FormErrors = {}
    const typedUrl = normalizeUrl(form.url)
    const cleanUrl = typedUrl ? safeUrl(typedUrl) : ''
    if (!form.title.trim()) next.title = 'Add a title.'
    if (cleanUrl === null) next.url = 'Enter a web address, for example https://example.com/post'
    if (!clients.some((c) => c.id === form.clientId)) next.clientId = 'Choose a client.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const input: ReferenceInput = {
      clientId: form.clientId,
      title: form.title.trim(),
      url: cleanUrl ?? '',
      type: isReferenceType(form.type) ? form.type : 'Other',
      tags: parseTags(form.tags),
      why: form.why.trim(),
      selectedText: form.selectedText.trim(),
      author: form.author.trim(),
      platform: isPlatform(form.platform) ? form.platform : '',
      account: isPlatform(form.platform) ? form.account.trim() : '',
      postFormat: isPlatform(form.platform) && isPostFormat(form.postFormat) ? form.postFormat : '',
      screenshotPath: existing?.screenshotPath ?? null,
      source: existing?.source ?? 'manual',
    }
    setSaving(true)
    let id: string | null
    if (existing) {
      id = (await updateReference(existing.id, input)) ? existing.id : null
    } else {
      id = (await addReference(input))?.id ?? null
    }
    setSaving(false)
    if (!id) return // the error banner explains what went wrong
    navigate(`/client/${input.clientId}?ref=${id}`)
  }

  return (
    <div className="page">
      <button type="button" className="back-link" onClick={() => navigate(-1)}>
        ← Back
      </button>
      <header className="page-header">
        <h1 className="page-title">{existing ? 'Edit reference' : 'New reference'}</h1>
      </header>

      <form className="form-layout" onSubmit={onSubmit} noValidate>
        <div className="form-main">
          <Field label="Title" htmlFor="ref-title" error={errors.title}>
            <input id="ref-title" className="sk-input" value={form.title} onChange={set('title')} aria-invalid={errors.title ? true : undefined} autoFocus={!existing} />
          </Field>
          <Field label="URL" htmlFor="ref-url" error={errors.url} hint="Optional. The page you want to come back to.">
            <input id="ref-url" className="sk-input" inputMode="url" value={form.url} onChange={onUrlChange} placeholder="https://" aria-invalid={errors.url ? true : undefined} />
          </Field>
          <div className="form-row">
            <Field label="Client" htmlFor="ref-client" error={errors.clientId}>
              <select id="ref-client" className="sk-input" value={form.clientId} onChange={set('clientId')} aria-invalid={errors.clientId ? true : undefined}>
                <option value="">Choose a client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Type" htmlFor="ref-type">
              <select id="ref-type" className="sk-input" value={form.type} onChange={set('type')}>
                <TypeOptions />
              </select>
            </Field>
          </div>
          <Field
            label="Tags"
            htmlFor="ref-tags"
            hint={knownTags.length ? `Separate with commas. Your tags: ${formatTags(knownTags)}` : 'Separate with commas, for example: reels, how-to'}
          >
            <input id="ref-tags" className="sk-input" value={form.tags} onChange={set('tags')} placeholder="reels, how-to" />
          </Field>
          <div className="sk-why">
            <Field label="Why are you saving this?" htmlFor="ref-why" hint="Optional, but it's what makes this easy to use later.">
              <textarea id="ref-why" className="sk-input" rows={4} value={form.why} onChange={set('why')} />
            </Field>
          </div>
          <div className="form-actions">
            <Button type="submit" variant="primary" disabled={saving}>
              {existing ? 'Save changes' : 'Save reference'}
            </Button>
            <Button onClick={() => navigate(-1)}>Cancel</Button>
          </div>
        </div>

        <div className="form-side">
          <p className="section-label">Optional details</p>
          <Field label="Selected text" htmlFor="ref-quote" hint="A quote from the page, or the post's text.">
            <textarea id="ref-quote" className="sk-input" rows={4} value={form.selectedText} onChange={set('selectedText')} />
          </Field>
          <Field label="Author" htmlFor="ref-author">
            <input id="ref-author" className="sk-input" value={form.author} onChange={set('author')} placeholder="@handle or name" />
          </Field>
          <p className="section-label">Social post</p>
          <Field label="Platform" htmlFor="ref-platform" hint="Filled in automatically when you paste a post link.">
            <select id="ref-platform" className="sk-input" value={form.platform} onChange={set('platform')}>
              <option value="">Not a social post</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Field>
          {form.platform ? (
            <>
              <Field label="Posted by (page or person)" htmlFor="ref-account">
                <input id="ref-account" className="sk-input" value={form.account} onChange={set('account')} placeholder="e.g. @nasscom" />
              </Field>
              <Field label="Post format" htmlFor="ref-format">
                <select id="ref-format" className="sk-input" value={form.postFormat} onChange={set('postFormat')}>
                  <option value="">Not set</option>
                  {POST_FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </Field>
            </>
          ) : null}
          <p className="muted small">Screenshot upload arrives with file storage in a later phase.</p>
        </div>
      </form>
    </div>
  )
}
