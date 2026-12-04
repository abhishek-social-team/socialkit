import type { ReactNode } from 'react'

export function Logo({ label = 'Research Desk' }: { label?: string }) {
  return (
    <span className="sk-logo">
      <span className="sk-logo__mark" aria-hidden="true" />
      {label}
    </span>
  )
}

export function TypeBadge({ type }: { type: string }) {
  return <span className="sk-badge">{type}</span>
}

type EmptyStateProps = {
  title: string
  children?: ReactNode
  action?: ReactNode
}

export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className="sk-empty">
      <p className="sk-empty__title">{title}</p>
      {children ? <p className="sk-empty__text">{children}</p> : null}
      {action ? <div className="sk-empty__action">{action}</div> : null}
    </div>
  )
}
