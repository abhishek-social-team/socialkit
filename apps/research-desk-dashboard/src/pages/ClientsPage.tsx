import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { formatDate, normalizeUrl, safeUrl } from '@socialkit/shared'
import type { Client, ClientInput } from '@socialkit/shared'
import { Button, ConfirmDialog, EmptyState, Field } from '@socialkit/ui'
import { useData } from '../data/DataContext.ts'

// /clients           list of clients
// /clients?add=1     list + "Add client" form
// /clients?edit=:id  list + "Edit client" form
export function ClientsPage() {
  const { clients, references, addClient, updateClient, deleteClient } = useData()
  const [params, setParams] = useSearchParams()
  const [toDelete, setToDelete] = useState<Client | null>(null)

  const editing = clients.find((c) => c.id === params.get('edit'))
  const formOpen = Boolean(editing) || params.get('add') === '1' || clients.length === 0
  const closeForm = () => setParams({}, { replace: true })

  const counts = new Map<string, number>()
  for (const r of references) counts.set(r.clientId, (counts.get(r.clientId) ?? 0) + 1)
  const sorted = [...clients].sort((a, b) => a.name.localeCompare(b.name))
  const deleteCount = toDelete ? (counts.get(toDelete.id) ?? 0) : 0

  return (
    <div className="page clients-page">
      <section className="clients-page__list" aria-labelledby="clients-title">
        <header className="page-header">
          <div>
            <h1 id="clients-title" className="page-title">
              Clients
            </h1>
            <p className="page-subtitle">
              {clients.length} {clients.length === 1 ? 'client' : 'clients'}
            </p>
          </div>
          <Button variant="primary" onClick={() => setParams({ add: '1' }, { replace: true })}>
            + Add client
          </Button>
        </header>

        {sorted.length === 0 ? (
          <EmptyState title="No clients yet">Add your first client to start saving research for them.</EmptyState>
        ) : (
          <ul className="client-list">
            {sorted.map((c) => {
              const site = safeUrl(c.website)
              return (
                <li key={c.id} className="client-row">
                  <div className="client-row__main">
                    <Link to={`/client/${c.id}`} className="client-row__name">
                      {c.name}
                    </Link>
                    <p className="client-row__meta">
                      {[c.industry, site ? new URL(site).hostname.replace(/^www\./, '') : ''].filter(Boolean).join(' · ') || 'No details yet'}
                    </p>
                  </div>
                  <p className="client-row__stats">
                    {counts.get(c.id) ?? 0} references
                    <br />
                    Added {formatDate(c.createdAt)}
                  </p>
                  <div className="client-row__actions">
                    <Button size="sm" onClick={() => setParams({ edit: c.id }, { replace: true })}>
                      Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => setToDelete(c)}>
                      Delete
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {formOpen ? (
        <ClientForm
          key={editing?.id ?? 'new'}
          client={editing}
          existingNames={clients.filter((c) => c.id !== editing?.id).map((c) => c.name.toLowerCase())}
          onSave={async (input) => {
            const ok = editing ? await updateClient(editing.id, input) : (await addClient(input)) !== null
            if (ok) closeForm()
            return ok
          }}
          onCancel={clients.length > 0 ? closeForm : undefined}
        />
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        title={`Delete ${toDelete?.name ?? 'client'}?`}
        message={
          deleteCount > 0
            ? `This also deletes its ${deleteCount} ${deleteCount === 1 ? 'reference' : 'references'}. This can't be undone. Tip: export them first from Settings.`
            : "This can't be undone."
        }
        confirmLabel="Delete client"
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          const target = toDelete
          setToDelete(null)
          if (!target) return
          if (target.id === editing?.id) closeForm()
          void deleteClient(target.id)
        }}
      />
    </div>
  )
}

type ClientFormProps = {
  client: Client | undefined
  existingNames: string[]
  onSave: (input: ClientInput) => Promise<boolean>
  onCancel?: () => void
}

function ClientForm({ client, existingNames, onSave, onCancel }: ClientFormProps) {
  const [name, setName] = useState(client?.name ?? '')
  const [industry, setIndustry] = useState(client?.industry ?? '')
  const [website, setWebsite] = useState(client?.website ?? '')
  const [description, setDescription] = useState(client?.description ?? '')
  const [errors, setErrors] = useState<{ name?: string; website?: string }>({})
  const [saving, setSaving] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    const typed = normalizeUrl(website)
    const cleanSite = typed ? safeUrl(typed) : ''
    if (!name.trim()) next.name = 'Add a name.'
    else if (existingNames.includes(name.trim().toLowerCase())) next.name = 'You already have a client with this name.'
    if (cleanSite === null) next.website = 'Enter a web address, for example bloomskincare.com'
    setErrors(next)
    if (Object.keys(next).length > 0) return
    setSaving(true)
    const ok = await onSave({ name: name.trim(), industry: industry.trim(), website: cleanSite ?? '', description: description.trim() })
    if (!ok) setSaving(false) // stays open; the error banner explains what went wrong
  }

  return (
    <form className="panel" onSubmit={onSubmit} noValidate aria-labelledby="client-form-title">
      <h2 id="client-form-title" className="panel__title">
        {client ? 'Edit client' : 'Add client'}
      </h2>
      <Field label="Name" htmlFor="client-name" error={errors.name}>
        <input id="client-name" className="sk-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bloom Skincare" aria-invalid={errors.name ? true : undefined} autoFocus />
      </Field>
      <Field label="Industry" htmlFor="client-industry">
        <input id="client-industry" className="sk-input" value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="e.g. Beauty" />
      </Field>
      <Field label="Website" htmlFor="client-website" error={errors.website}>
        <input id="client-website" className="sk-input" inputMode="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" aria-invalid={errors.website ? true : undefined} />
      </Field>
      <Field label="Description (optional)" htmlFor="client-description">
        <textarea id="client-description" className="sk-input" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>
      <div className="form-actions">
        <Button type="submit" variant="primary" disabled={saving}>
          {client ? 'Save changes' : 'Save client'}
        </Button>
        {onCancel ? <Button onClick={onCancel}>Cancel</Button> : null}
      </div>
    </form>
  )
}
