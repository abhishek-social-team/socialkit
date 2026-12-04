// Temporary component that proves the apps can use shared UI code.
// Real screens come after the wireframes are approved (Phase 2).

type PlaceholderProps = {
  title: string
  subtitle: string
}

export function Placeholder({ title, subtitle }: PlaceholderProps) {
  return (
    <div
      style={{
        fontFamily: 'system-ui, sans-serif',
        padding: 24,
        color: '#1f2328',
      }}
    >
      <h1 style={{ fontSize: 18, margin: '0 0 6px' }}>{title}</h1>
      <p style={{ fontSize: 14, margin: 0, color: '#59636e' }}>{subtitle}</p>
    </div>
  )
}
