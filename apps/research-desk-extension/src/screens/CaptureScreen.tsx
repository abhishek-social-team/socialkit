import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { DEFAULT_REFERENCE_TYPE, createSampleData, domainFromUrl, parseTags, suggestTags, suggestType } from '@socialkit/shared'
import { Button, Field, TypeOptions } from '@socialkit/ui'
import { captureCurrentPage } from '../capture/capturePage.ts'
import type { CapturedPage } from '../capture/capturePage.ts'

export type SavedSummary = { title: string; clientName: string }

// Remembers the last client you saved to, so repeat saves are one click.
const LAST_CLIENT_KEY = 'research-desk:last-client'

// Preview: the client list comes from the starting data. Phase 4 loads your real clients.
const clients = [...createSampleData().clients].sort((a, b) => a.name.localeCompare(b.name))

const STATUS_NOTES: Record<CapturedPage['status'], string | null> = {
  full: null,
  basic: "Chrome didn't let the extension read this page, so only the title and link were captured.",
  unsupported: "This isn't a normal web page (for example a chrome:// page or the Chrome Web Store), so it can't be saved. Open the page you want to save and try again.",
  preview: 'Preview outside Chrome: showing a sample page.',
}

export function CaptureScreen({ onSaved }: { onSaved: (saved: SavedSummary) => void }) {
  const [page, setPage] = useState<CapturedPage | null>(null)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [title, setTitle] = useState('')
  const [selectedText, setSelectedText] = useState('')
  const [clientId, setClientId] = useState(() => {
    const last = localStorage.getItem(LAST_CLIENT_KEY) ?? ''
    return clients.some((c) => c.id === last) ? last : ''
  })
  const [type, setType] = useState<string>(DEFAULT_REFERENCE_TYPE)
  const [tags, setTags] = useState('')
  const [why, setWhy] = useState('')
  const [errors, setErrors] = useState<{ title?: string; clientId?: string }>({})

  // Read the current tab once, when the popup opens.
  useEffect(() => {
    let cancelled = false
    captureCurrentPage().then((captured) => {
      if (cancelled) return
      setPage(captured)
      setTitle(captured.title)
      setSelectedText(captured.selectedText)
      setType((current) => suggestType(captured) ?? current)
      // Phase 4: pass the user's existing tags as the second argument.
      setSuggestions(suggestTags(captured))
    })
    return () => {
      cancelled = true
    }
  }, [])

  const currentTags = parseTags(tags)
  const toggleTag = (tag: string) => {
    const next = currentTags.includes(tag) ? currentTags.filter((t) => t !== tag) : [...currentTags, tag]
    setTags(next.join(', '))
  }

  const canSave = page !== null && page.status !== 'unsupported'

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!canSave) return
    const next: typeof errors = {}
    if (!title.trim()) next.title = 'Add a title.'
    const client = clients.find((c) => c.id === clientId)
    if (!client) next.clientId = 'Choose a client.'
    setErrors(next)
    if (!client || Object.keys(next).length > 0) return
    localStorage.setItem(LAST_CLIENT_KEY, client.id)
    // Phase 4: save to Supabase here: page.url, title, selectedText, page.author,
    // client, type, parseTags(tags), why, source 'extension'.
    onSaved({ title: title.trim(), clientName: client.name })
  }

  if (!page) {
    return (
      <div className="popup__body popup__body--roomy popup__center" role="status">
        <p className="popup__text">Reading this page…</p>
      </div>
    )
  }

  const note = STATUS_NOTES[page.status]
  const domain = domainFromUrl(page.url)

  return (
    <form className="popup__form" onSubmit={onSubmit} noValidate>
      <div className="popup__body">
        {domain ? (
          <p className="popup__source" title={page.url}>
            <span className="popup__favicon" aria-hidden="true" />
            <span className="popup__source-text">
              {domain}
              {page.author ? ` · ${page.author}` : ''}
            </span>
          </p>
        ) : null}
        {note ? <p className={page.status === 'unsupported' ? 'popup__notice popup__notice--warn' : 'popup__notice'}>{note}</p> : null}

        <Field label="Title" htmlFor="cap-title" error={errors.title}>
          <input id="cap-title" className="sk-input sk-input--compact" value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={errors.title ? true : undefined} disabled={!canSave} />
        </Field>
        <Field label="Selected text" htmlFor="cap-quote" hint={selectedText ? undefined : 'Tip: highlight text on the page before clicking the icon.'}>
          <textarea id="cap-quote" className="sk-input sk-input--compact popup__quote" rows={2} value={selectedText} onChange={(e) => setSelectedText(e.target.value)} disabled={!canSave} />
        </Field>
        <div className="popup__row">
          <Field label="Client" htmlFor="cap-client" error={errors.clientId}>
            <select id="cap-client" className="sk-input sk-input--compact" value={clientId} onChange={(e) => setClientId(e.target.value)} aria-invalid={errors.clientId ? true : undefined} disabled={!canSave}>
              <option value="">Choose a client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Type" htmlFor="cap-type">
            <select id="cap-type" className="sk-input sk-input--compact" value={type} onChange={(e) => setType(e.target.value)} disabled={!canSave}>
              <TypeOptions />
            </select>
          </Field>
        </div>
        <Field label="Tags" htmlFor="cap-tags">
          <input id="cap-tags" className="sk-input sk-input--compact" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="ai, b2b" disabled={!canSave} />
        </Field>
        {suggestions.length > 0 && canSave ? (
          <div className="popup__suggestions">
            <span className="popup__suggestions-label" id="tag-suggestions-label">
              Suggested from this page:
            </span>
            <div className="popup__chips" role="group" aria-labelledby="tag-suggestions-label">
              {suggestions.map((tag) => {
                const on = currentTags.includes(tag)
                return (
                  <button key={tag} type="button" className={on ? 'popup__chip is-on' : 'popup__chip'} aria-pressed={on} onClick={() => toggleTag(tag)}>
                    {on ? '✓ ' : '+ '}#{tag}
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}
        <div className="sk-why popup__why">
          <Field label="Why are you saving this?" htmlFor="cap-why">
            <textarea id="cap-why" className="sk-input sk-input--compact" rows={2} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="e.g. Strong opening line, try this angle for Mastek" disabled={!canSave} />
          </Field>
        </div>
        <label className="popup__check">
          <input type="checkbox" disabled /> Attach a screenshot of the visible page <span className="popup__soon">(coming soon)</span>
        </label>
      </div>
      <footer className="popup__footer">
        <Button type="submit" variant="primary" className="popup__full" disabled={!canSave}>
          Save reference
        </Button>
      </footer>
    </form>
  )
}
