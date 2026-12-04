import { parseTags } from '@socialkit/shared'
import type { Client } from '@socialkit/shared'
import { Field, TypeOptions } from '@socialkit/ui'

type CommonFieldsProps = {
  clients: Client[]
  idPrefix: string
  clientId: string
  onClientChange: (value: string) => void
  clientError?: string
  type: string
  onTypeChange: (value: string) => void
  tags: string
  onTagsChange: (value: string) => void
  suggestions: string[]
  why: string
  onWhyChange: (value: string) => void
  whyPlaceholder: string
  disabled?: boolean
}

// Client, type, tags (with suggestion chips) and "Why are you saving this?".
// Shared by "This page" and "Paste a post link".
export function CommonFields(props: CommonFieldsProps) {
  const { idPrefix: p, disabled } = props
  const currentTags = parseTags(props.tags)
  const toggleTag = (tag: string) => {
    const next = currentTags.includes(tag) ? currentTags.filter((t) => t !== tag) : [...currentTags, tag]
    props.onTagsChange(next.join(', '))
  }

  return (
    <>
      <div className="popup__row">
        <Field label="Client" htmlFor={`${p}-client`} error={props.clientError}>
          <select
            id={`${p}-client`}
            className="sk-input sk-input--compact"
            value={props.clientId}
            onChange={(e) => props.onClientChange(e.target.value)}
            aria-invalid={props.clientError ? true : undefined}
            disabled={disabled}
          >
            <option value="">Choose a client</option>
            {props.clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Type" htmlFor={`${p}-type`}>
          <select id={`${p}-type`} className="sk-input sk-input--compact" value={props.type} onChange={(e) => props.onTypeChange(e.target.value)} disabled={disabled}>
            <TypeOptions />
          </select>
        </Field>
      </div>
      <Field label="Tags" htmlFor={`${p}-tags`}>
        <input id={`${p}-tags`} className="sk-input sk-input--compact" value={props.tags} onChange={(e) => props.onTagsChange(e.target.value)} placeholder="ai, b2b" disabled={disabled} />
      </Field>
      {props.suggestions.length > 0 && !disabled ? (
        <div className="popup__suggestions">
          <span className="popup__suggestions-label" id={`${p}-suggestions-label`}>
            Suggested tags:
          </span>
          <div className="popup__chips" role="group" aria-labelledby={`${p}-suggestions-label`}>
            {props.suggestions.map((tag) => {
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
        <Field label="Why are you saving this?" htmlFor={`${p}-why`}>
          <textarea
            id={`${p}-why`}
            className="sk-input sk-input--compact"
            rows={2}
            value={props.why}
            onChange={(e) => props.onWhyChange(e.target.value)}
            placeholder={props.whyPlaceholder}
            disabled={disabled}
          />
        </Field>
      </div>
    </>
  )
}
