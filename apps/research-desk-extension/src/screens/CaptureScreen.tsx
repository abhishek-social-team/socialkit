import { useState } from 'react'
import type { FormEvent } from 'react'
import { DEFAULT_REFERENCE_TYPE, createSampleData, domainFromUrl } from '@socialkit/shared'
import { Button, Field, TypeOptions } from '@socialkit/ui'
import { SAMPLE_PAGE } from '../config.ts'

export type SavedSummary = { title: string; clientName: string }

// Remembers the last client you saved to, so repeat saves are one click.
const LAST_CLIENT_KEY = 'research-desk:last-client'

// Preview: the client list comes from the starting data. Phase 4 loads your real clients.
const clients = [...createSampleData().clients].sort((a, b) => a.name.localeCompare(b.name))

export function CaptureScreen({ onSaved }: { onSaved: (saved: SavedSummary) => void }) {
  const [title, setTitle] = useState(SAMPLE_PAGE.title)
  const [selectedText, setSelectedText] = useState(SAMPLE_PAGE.selectedText)
  const [clientId, setClientId] = useState(() => {
    const last = localStorage.getItem(LAST_CLIENT_KEY) ?? ''
    return clients.some((c) => c.id === last) ? last : ''
  })
  const [type, setType] = useState<string>(DEFAULT_REFERENCE_TYPE)
  const [tags, setTags] = useState('')
  const [why, setWhy] = useState('')
  const [errors, setErrors] = useState<{ title?: string; clientId?: string }>({})

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!title.trim()) next.title = 'Add a title.'
    const client = clients.find((c) => c.id === clientId)
    if (!client) next.clientId = 'Choose a client.'
    setErrors(next)
    if (!client || Object.keys(next).length > 0) return
    localStorage.setItem(LAST_CLIENT_KEY, client.id)
    // Phase 4: save to Supabase here (title, url, selectedText, client, type, tags, why).
    onSaved({ title: title.trim(), clientName: client.name })
  }

  return (
    <form className="popup__form" onSubmit={onSubmit} noValidate>
      <div className="popup__body">
        <p className="popup__source">
          <span className="popup__favicon" aria-hidden="true" />
          {domainFromUrl(SAMPLE_PAGE.url)} · sample page (preview)
        </p>
        <Field label="Title" htmlFor="cap-title" error={errors.title}>
          <input id="cap-title" className="sk-input sk-input--compact" value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={errors.title ? true : undefined} />
        </Field>
        <Field label="Selected text" htmlFor="cap-quote">
          <textarea id="cap-quote" className="sk-input sk-input--compact popup__quote" rows={2} value={selectedText} onChange={(e) => setSelectedText(e.target.value)} />
        </Field>
        <div className="popup__row">
          <Field label="Client" htmlFor="cap-client" error={errors.clientId}>
            <select id="cap-client" className="sk-input sk-input--compact" value={clientId} onChange={(e) => setClientId(e.target.value)} aria-invalid={errors.clientId ? true : undefined}>
              <option value="">Choose a client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Type" htmlFor="cap-type">
            <select id="cap-type" className="sk-input sk-input--compact" value={type} onChange={(e) => setType(e.target.value)}>
              <TypeOptions />
            </select>
          </Field>
        </div>
        <Field label="Tags" htmlFor="cap-tags">
          <input id="cap-tags" className="sk-input sk-input--compact" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="ai, b2b" />
        </Field>
        <div className="sk-why popup__why">
          <Field label="Why are you saving this?" htmlFor="cap-why">
            <textarea id="cap-why" className="sk-input sk-input--compact" rows={2} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="e.g. Strong opening line, try this angle for Mastek" />
          </Field>
        </div>
        <label className="popup__check">
          <input type="checkbox" disabled /> Attach a screenshot of the visible page <span className="popup__soon">(coming soon)</span>
        </label>
      </div>
      <footer className="popup__footer">
        <Button type="submit" variant="primary" className="popup__full">
          Save reference
        </Button>
      </footer>
    </form>
  )
}
