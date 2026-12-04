import { useEffect, useState } from 'react'
import { SCREENSHOT_BUCKET } from '@socialkit/shared'
import { supabase } from '../lib/supabase.ts'

// Shows a screenshot from the private bucket. Private files need a temporary
// signed link (valid for 1 hour) that only works for the signed-in owner's files.
// Render with key={path} so a different screenshot starts fresh.
export function Screenshot({ path, title }: { path: string; title: string }) {
  const [state, setState] = useState<{ status: 'loading' } | { status: 'ready'; url: string } | { status: 'error' }>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    supabase.storage
      .from(SCREENSHOT_BUCKET)
      .createSignedUrl(path, 60 * 60)
      .then(({ data, error }) => {
        if (!cancelled) setState(error || !data ? { status: 'error' } : { status: 'ready', url: data.signedUrl })
      })
    return () => {
      cancelled = true
    }
  }, [path])

  if (state.status === 'loading') return <div className="detail__shot detail__shot--placeholder">Loading screenshot…</div>
  if (state.status === 'error') return <div className="detail__shot detail__shot--placeholder">Couldn't load the screenshot.</div>
  return (
    <a href={state.url} target="_blank" rel="noopener noreferrer" title="Open full size">
      <img className="detail__shot" src={state.url} alt={`Screenshot of ${title}`} />
    </a>
  )
}
