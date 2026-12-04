import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { PLATFORMS, domainFromUrl, formatDate, formatTags } from '@socialkit/shared'
import { Button, EmptyState, TypeBadge, TypeOptions, buttonClass } from '@socialkit/ui'
import { useData } from '../data/DataContext.ts'
import { ReferenceDetail } from '../components/ReferenceDetail.tsx'
import { Welcome } from '../components/Welcome.tsx'

// The library: all references, or one client's references (/client/:clientId).
// Search, filters, sort and the open reference live in the address bar
// (?q=…&type=…&tag=…&sort=…&ref=…) so the back button and bookmarks work.
export function LibraryPage() {
  const { clientId } = useParams()
  const { clients, references } = useData()
  const [params, setParams] = useSearchParams()

  if (clients.length === 0) return <Welcome />
  const client = clientId ? clients.find((c) => c.id === clientId) : undefined
  if (clientId && !client) return <Navigate to="/" replace />

  const q = params.get('q') ?? ''
  const typeFilter = params.get('type') ?? ''
  const tagFilter = params.get('tag') ?? ''
  const platformFilter = params.get('platform') ?? ''
  const clientFilter = client ? client.id : (params.get('client') ?? '')
  const sort = params.get('sort') === 'oldest' ? 'oldest' : 'newest'
  const selectedId = params.get('ref')

  const withParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    return next
  }
  const update = (key: string, value: string) => setParams(withParam(key, value), { replace: true })
  const clearFilters = () => {
    const next = new URLSearchParams()
    if (params.get('sort')) next.set('sort', sort)
    setParams(next, { replace: true })
  }

  const clientName = new Map(clients.map((c) => [c.id, c.name]))
  const inScope = references.filter((r) => !clientFilter || r.clientId === clientFilter)
  const needle = q.trim().toLowerCase()
  const visible = inScope
    .filter((r) => !typeFilter || r.type === typeFilter)
    .filter((r) => !tagFilter || r.tags.includes(tagFilter))
    .filter((r) => !platformFilter || r.platform === platformFilter)
    .filter(
      (r) =>
        !needle ||
        [r.title, r.why, r.selectedText, r.author, r.account, r.platform, domainFromUrl(r.url), clientName.get(r.clientId) ?? '', ...r.tags].some(
          (text) => text.toLowerCase().includes(needle),
        ),
    )
    .sort((a, b) => (sort === 'newest' ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt)))
  const allTags = [...new Set(inScope.flatMap((r) => r.tags))].sort()
  const usedPlatforms = PLATFORMS.filter((p) => inScope.some((r) => r.platform === p))
  const selected = selectedId ? references.find((r) => r.id === selectedId) : undefined

  const title = client ? client.name : 'All references'
  const subtitle = client
    ? `${inScope.length} saved${client.industry ? ` · ${client.industry}` : ''}`
    : `${references.length} saved across ${clients.length} ${clients.length === 1 ? 'client' : 'clients'}`

  return (
    <div className={selected ? 'library library--with-detail' : 'library'}>
      <section className="library__main" aria-labelledby="library-title">
        <header className="page-header">
          <div>
            <h1 id="library-title" className="page-title">
              {title}
            </h1>
            <p className="page-subtitle">{subtitle}</p>
          </div>
          <div className="page-actions">
            {client ? (
              <Link to={`/clients?edit=${client.id}`} className={buttonClass('ghost')}>
                Edit client
              </Link>
            ) : null}
            <Link to="/settings" className={buttonClass('secondary')}>
              Export
            </Link>
          </div>
        </header>

        <div className="toolbar" role="search">
          <label className="sk-visually-hidden" htmlFor="library-search">
            Search references
          </label>
          <input
            id="library-search"
            type="search"
            className="sk-input toolbar__search"
            placeholder="Search titles, notes, tags…"
            value={q}
            onChange={(e) => update('q', e.target.value)}
          />
          {client ? null : (
            <select aria-label="Filter by client" className="sk-input toolbar__select" value={clientFilter} onChange={(e) => update('client', e.target.value)}>
              <option value="">All clients</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          <select aria-label="Filter by type" className="sk-input toolbar__select" value={typeFilter} onChange={(e) => update('type', e.target.value)}>
            <option value="">All types</option>
            <TypeOptions />
          </select>
          <select aria-label="Filter by tag" className="sk-input toolbar__select" value={tagFilter} onChange={(e) => update('tag', e.target.value)}>
            <option value="">All tags</option>
            {allTags.map((t) => (
              <option key={t} value={t}>
                #{t}
              </option>
            ))}
          </select>
          {usedPlatforms.length > 0 || platformFilter ? (
            <select aria-label="Filter by platform" className="sk-input toolbar__select" value={platformFilter} onChange={(e) => update('platform', e.target.value)}>
              <option value="">All platforms</option>
              {usedPlatforms.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          ) : null}
          <select aria-label="Sort" className="sk-input toolbar__select" value={sort} onChange={(e) => update('sort', e.target.value === 'oldest' ? 'oldest' : '')}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        {inScope.length === 0 ? (
          <EmptyState
            title={client ? `No references for ${client.name} yet` : 'No references yet'}
            action={
              <Link to={client ? `/new?client=${client.id}` : '/new'} className={buttonClass('primary')}>
                + New reference
              </Link>
            }
          >
            Save pages with the Chrome extension, or add one by hand.
          </EmptyState>
        ) : visible.length === 0 ? (
          <EmptyState title="No matches" action={<Button onClick={clearFilters}>Clear search and filters</Button>}>
            Try a different search, or remove a filter.
          </EmptyState>
        ) : (
          <ul className="ref-list">
            {visible.map((r) => {
              const isSelected = r.id === selectedId
              const domain = domainFromUrl(r.url)
              return (
                <li key={r.id}>
                  <Link
                    to={{ search: withParam('ref', r.id).toString() }}
                    className={isSelected ? 'ref-row is-selected' : 'ref-row'}
                    aria-current={isSelected ? 'true' : undefined}
                  >
                    <div className="ref-row__top">
                      <span className="ref-row__title">{r.title}</span>
                      <time className="ref-row__date" dateTime={r.createdAt}>
                        {formatDate(r.createdAt)}
                      </time>
                    </div>
                    <div className="ref-row__meta">
                      {r.platform ? (
                        <span className="ref-row__social">{[r.platform, r.account, r.postFormat].filter(Boolean).join(' · ')}</span>
                      ) : domain ? (
                        <span>{domain}</span>
                      ) : null}
                      {client ? null : <span>{clientName.get(r.clientId)}</span>}
                      <TypeBadge type={r.type} />
                      {r.tags.length > 0 ? <span className="ref-row__tags">{formatTags(r.tags)}</span> : null}
                    </div>
                    {r.why ? (
                      <p className="ref-row__why">
                        <strong>Why: </strong>
                        {r.why}
                      </p>
                    ) : null}
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {selected ? (
        <ReferenceDetail
          key={selected.id}
          reference={selected}
          client={clients.find((c) => c.id === selected.clientId)}
          closeTo={{ search: withParam('ref', '').toString() }}
        />
      ) : null}
    </div>
  )
}
