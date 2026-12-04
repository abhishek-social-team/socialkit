import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { To } from 'react-router'
import { domainFromUrl, formatDate, formatTags, safeUrl } from '@socialkit/shared'
import type { Client, Reference } from '@socialkit/shared'
import { Button, ConfirmDialog, TypeBadge, buttonClass } from '@socialkit/ui'
import { useData } from '../data/DataContext.ts'

type ReferenceDetailProps = {
  reference: Reference
  client: Client | undefined
  closeTo: To
}

export function ReferenceDetail({ reference: r, client, closeTo }: ReferenceDetailProps) {
  const { deleteReference } = useData()
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const url = safeUrl(r.url)
  const screenshot = r.screenshotUrl ? safeUrl(r.screenshotUrl) : null

  return (
    <aside className="detail" aria-labelledby="detail-title">
      <div className="detail__top">
        <div className="detail__context">
          <TypeBadge type={r.type} />
          {client ? <Link to={`/client/${client.id}`}>{client.name}</Link> : null}
        </div>
        <Link to={closeTo} className={buttonClass('ghost', 'sm')} aria-label="Close details">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </Link>
      </div>

      <div>
        <h2 id="detail-title" className="detail__title">
          {r.title}
        </h2>
        {url ? (
          <a className="detail__source" href={url} target="_blank" rel="noopener noreferrer">
            {domainFromUrl(url)} · Open source ↗
          </a>
        ) : null}
      </div>

      {r.why ? (
        <section className="sk-why">
          <h3 className="sk-why__label">Why I saved this</h3>
          <p className="detail__why">{r.why}</p>
        </section>
      ) : (
        <p className="detail__nowhy">
          No note yet. <Link to={`/references/${r.id}/edit`}>Add why you saved this</Link>
        </p>
      )}

      {r.selectedText ? (
        <section>
          <h3 className="detail__label">{r.platform ? 'Post text' : 'Selected text'}</h3>
          <blockquote className="detail__quote">{r.selectedText}</blockquote>
        </section>
      ) : null}

      {screenshot ? <img className="detail__shot" src={screenshot} alt={`Screenshot of ${r.title}`} /> : null}

      <dl className="detail__meta">
        {r.tags.length > 0 ? (
          <>
            <dt>Tags</dt>
            <dd>{formatTags(r.tags)}</dd>
          </>
        ) : null}
        {r.platform ? (
          <>
            <dt>Platform</dt>
            <dd>{r.platform}</dd>
          </>
        ) : null}
        {r.account ? (
          <>
            <dt>Posted by</dt>
            <dd>{r.account}</dd>
          </>
        ) : null}
        {r.postFormat ? (
          <>
            <dt>Format</dt>
            <dd>{r.postFormat}</dd>
          </>
        ) : null}
        {r.author ? (
          <>
            <dt>Author</dt>
            <dd>{r.author}</dd>
          </>
        ) : null}
        <dt>Saved</dt>
        <dd>
          {formatDate(r.createdAt)}, {r.source === 'extension' ? 'from the extension' : 'added by hand'}
        </dd>
      </dl>

      <div className="detail__actions">
        <Link to={`/references/${r.id}/edit`} className={buttonClass('primary')}>
          Edit
        </Link>
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Delete
        </Button>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Delete this reference?"
        message={`“${r.title}” will be removed. This can't be undone.`}
        confirmLabel="Delete"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false)
          void deleteReference(r.id).then((ok) => {
            if (ok) navigate(closeTo, { replace: true })
          })
        }}
      />
    </aside>
  )
}
