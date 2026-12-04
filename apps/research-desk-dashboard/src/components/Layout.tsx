import { Link, NavLink, Outlet } from 'react-router'
import { buttonClass } from '@socialkit/ui'
import { useAuth } from '../auth/AuthContext.ts'
import { useData } from '../data/DataContext.ts'
import { BrandLogo } from './BrandLogo.tsx'

export function Layout() {
  return (
    <div className="app">
      <Sidebar />
      <main className="app__main">
        <DataStatus />
      </main>
    </div>
  )
}

// Shows a loading message, a load error with "Try again", or the page itself.
// Errors from saving or deleting appear as a banner above the page.
function DataStatus() {
  const { status, error, clearError, reload } = useData()
  if (status === 'loading') return <p className="page-loading">Loading your research…</p>
  if (status === 'error') {
    return (
      <div className="page">
        <div className="banner banner--error" role="alert">
          <span>Couldn't load your research. {error}</span>
          <button type="button" className="banner__action" onClick={() => void reload()}>
            Try again
          </button>
        </div>
      </div>
    )
  }
  return (
    <>
      {error ? (
        <div className="banner banner--error banner--floating" role="alert">
          <span>{error}</span>
          <button type="button" className="banner__action" onClick={clearError}>
            Dismiss
          </button>
        </div>
      ) : null}
      <Outlet />
    </>
  )
}

function Sidebar() {
  const { clients, references } = useData()
  const { user } = useAuth()
  const counts = new Map<string, number>()
  for (const r of references) counts.set(r.clientId, (counts.get(r.clientId) ?? 0) + 1)
  const sortedClients = [...clients].sort((a, b) => a.name.localeCompare(b.name))

  return (
    <aside className="sidebar" aria-label="Sidebar">
      <Link to="/" className="sidebar__brand">
        <BrandLogo />
      </Link>
      <Link to="/new" className={buttonClass('primary')}>
        + New reference
      </Link>
      <nav className="sidebar__nav" aria-label="Main">
        <NavLink to="/" end className="sidebar__link">
          <span className="sidebar__name">All references</span>
          <span className="sidebar__count">{references.length}</span>
        </NavLink>
      </nav>
      <nav className="sidebar__section" aria-label="Clients">
        <div className="sidebar__heading">
          <span>Clients</span>
          <Link to="/clients">Manage</Link>
        </div>
        {sortedClients.map((client) => (
          <NavLink key={client.id} to={`/client/${client.id}`} className="sidebar__link">
            <span className="sidebar__name">{client.name}</span>
            <span className="sidebar__count">{counts.get(client.id) ?? 0}</span>
          </NavLink>
        ))}
        <Link to="/clients?add=1" className="sidebar__link sidebar__link--muted">
          + Add client
        </Link>
      </nav>
      <div className="sidebar__footer">
        <NavLink to="/settings" className="sidebar__link">
          Settings
        </NavLink>
        <div className="sidebar__email">{user?.email}</div>
      </div>
    </aside>
  )
}
