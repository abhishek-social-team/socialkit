import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { referencesToCsv, referencesToJson } from '@socialkit/shared'
import { Button, ConfirmDialog, Field } from '@socialkit/ui'
import { useAuth } from '../auth/AuthContext.ts'
import { useData } from '../data/DataContext.ts'

function downloadFile(filename: string, content: string, mimeType: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'client'
}

export function SettingsPage() {
  const navigate = useNavigate()
  const { clients, references, addStartingClients, clearAllData } = useData()
  const { user, signOut } = useAuth()
  const [message, setMessage] = useState<string | null>(null)
  const [scope, setScope] = useState('')
  const [format, setFormat] = useState<'csv' | 'json'>('csv')
  const [confirm, setConfirm] = useState<'clear' | null>(null)

  const scopeClient = clients.find((c) => c.id === scope)
  const toExport = scopeClient ? references.filter((r) => r.clientId === scopeClient.id) : references

  const onExport = () => {
    const date = new Date().toISOString().slice(0, 10)
    const name = `research-desk-${scopeClient ? slugify(scopeClient.name) : 'all'}-${date}`
    if (format === 'csv') downloadFile(`${name}.csv`, referencesToCsv(toExport, clients), 'text/csv;charset=utf-8')
    else downloadFile(`${name}.json`, referencesToJson(toExport, clients, { allClients: !scopeClient }), 'application/json')
  }

  return (
    <div className="page settings">
      <h1 className="page-title">Settings</h1>

      <section className="settings-section" aria-labelledby="account-title">
        <h2 id="account-title">Account</h2>
        <p>
          <span className="muted">Signed in as </span>
          {user?.email}
        </p>
        <div className="form-actions">
          <Button
            onClick={async () => {
              await signOut()
              navigate('/login', { replace: true })
            }}
          >
            Sign out
          </Button>
        </div>
      </section>

      <section className="settings-section" aria-labelledby="export-title">
        <div>
          <h2 id="export-title">Export</h2>
          <p className="muted">Download your references as a file. Use it as a backup, or open it in Excel or Google Sheets.</p>
        </div>
        <div className="export-row">
          <Field label="What to export" htmlFor="export-scope">
            <select id="export-scope" className="sk-input" value={scope} onChange={(e) => setScope(e.target.value)}>
              <option value="">All references ({references.length})</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({references.filter((r) => r.clientId === c.id).length})
                </option>
              ))}
            </select>
          </Field>
          <fieldset className="radio-group">
            <legend className="sk-label">Format</legend>
            <label className="radio">
              <input type="radio" name="format" checked={format === 'csv'} onChange={() => setFormat('csv')} /> CSV (spreadsheet)
            </label>
            <label className="radio">
              <input type="radio" name="format" checked={format === 'json'} onChange={() => setFormat('json')} /> JSON
            </label>
          </fieldset>
          <Button variant="primary" onClick={onExport} disabled={toExport.length === 0}>
            Download
          </Button>
        </div>
      </section>

      <section className="settings-section" aria-labelledby="data-title">
        <h2 id="data-title">Your data</h2>
        <p className="muted-strong">
          We store only what you choose to save: your clients, your references (title, link, selected text, notes and tags) and any screenshots you
          attach. We never read your browsing history, cookies or social media accounts.
        </p>
        <p className="muted small">
          Read the full <Link to="/privacy">privacy policy</Link>.
        </p>
      </section>

      <section className="settings-section" aria-labelledby="manage-title">
        <h2 id="manage-title">Manage data</h2>
        <p className="muted">
          Add back any of the agency's starting clients you've deleted, or delete everything in your account (all clients and references). Other
          people's accounts are never affected.
        </p>
        <div className="form-actions">
          <Button
            onClick={async () => {
              const added = await addStartingClients()
              if (added !== null) setMessage(added === 0 ? 'You already have all the starting clients.' : `Added ${added} ${added === 1 ? 'client' : 'clients'}.`)
            }}
          >
            Add starting clients
          </Button>
          <Button variant="danger" onClick={() => setConfirm('clear')}>
            Delete all my data
          </Button>
        </div>
        {message ? (
          <p className="form-notice" role="status">
            {message}
          </p>
        ) : null}
      </section>

      <ConfirmDialog
        open={confirm !== null}
        title="Delete all your data?"
        message={`All ${clients.length} clients and ${references.length} references in your account will be permanently deleted. This can't be undone. Tip: download an export first.`}
        confirmLabel="Delete everything"
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          setConfirm(null)
          if (await clearAllData()) navigate('/')
        }}
      />
    </div>
  )
}
