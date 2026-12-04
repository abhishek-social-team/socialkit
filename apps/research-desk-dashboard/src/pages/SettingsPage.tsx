import { useState } from 'react'
import { useNavigate } from 'react-router'
import { referencesToCsv, referencesToJson } from '@socialkit/shared'
import { Button, ConfirmDialog, Field } from '@socialkit/ui'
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
  const { clients, references, resetSampleData, clearAllData } = useData()
  const [scope, setScope] = useState('')
  const [format, setFormat] = useState<'csv' | 'json'>('csv')
  const [confirm, setConfirm] = useState<'reset' | 'clear' | null>(null)

  const scopeClient = clients.find((c) => c.id === scope)
  const toExport = scopeClient ? references.filter((r) => r.clientId === scopeClient.id) : references

  const onExport = () => {
    const date = new Date().toISOString().slice(0, 10)
    const name = `research-desk-${scopeClient ? slugify(scopeClient.name) : 'all'}-${date}`
    if (format === 'csv') downloadFile(`${name}.csv`, referencesToCsv(toExport, clients), 'text/csv;charset=utf-8')
    else downloadFile(`${name}.json`, referencesToJson(toExport, clients), 'application/json')
  }

  return (
    <div className="page settings">
      <h1 className="page-title">Settings</h1>

      <section className="settings-section" aria-labelledby="account-title">
        <h2 id="account-title">Account</h2>
        <p>
          <span className="muted">Signed in as </span>you@agency.com
        </p>
        <div className="form-actions">
          <Button onClick={() => navigate('/login')}>Sign out</Button>
        </div>
        <p className="muted small">Real accounts and password changes arrive when sign-in is connected (Phase 4).</p>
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
        <p className="muted small">The full privacy policy will be published before the public release.</p>
      </section>

      <section className="settings-section" aria-labelledby="preview-title">
        <h2 id="preview-title">Preview data (temporary)</h2>
        <p className="muted">
          Until accounts are connected, everything is stored in this browser only. Clear it to see the first-visit screens, or reset it to go back
          to the starting client list.
        </p>
        <div className="form-actions">
          <Button onClick={() => setConfirm('reset')}>Reset to starting clients</Button>
          <Button variant="danger" onClick={() => setConfirm('clear')}>
            Clear all data
          </Button>
        </div>
      </section>

      <ConfirmDialog
        open={confirm !== null}
        title={confirm === 'clear' ? 'Clear all data?' : 'Reset to starting clients?'}
        message={
          confirm === 'clear'
            ? 'All clients and references in this browser will be removed.'
            : 'All references in this browser will be removed and the client list will go back to the starting 10 clients.'
        }
        confirmLabel={confirm === 'clear' ? 'Clear all' : 'Reset'}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm === 'clear') clearAllData()
          else resetSampleData()
          setConfirm(null)
          navigate('/')
        }}
      />
    </div>
  )
}
