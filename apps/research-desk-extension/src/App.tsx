import { useEffect, useState } from 'react'
import { Logo } from '@socialkit/ui'
import { DASHBOARD_URL } from './config.ts'
import { supabase } from './lib/supabase.ts'
import { CaptureScreen } from './screens/CaptureScreen.tsx'
import type { SavedSummary } from './screens/CaptureScreen.tsx'
import { SavedScreen } from './screens/SavedScreen.tsx'
import { SignInScreen } from './screens/SignInScreen.tsx'

// The popup's sign-in is its own Supabase session (kept in chrome.storage.local),
// separate from the dashboard's. Same email and password for both.
type Screen = { name: 'loading' } | { name: 'signin' } | { name: 'capture' } | { name: 'saved'; saved: SavedSummary }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'loading' })
  const [email, setEmail] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? '')
      setScreen(data.session ? { name: 'capture' } : { name: 'signin' })
    })
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setEmail(session?.user.email ?? '')
      if (event === 'SIGNED_OUT') setScreen({ name: 'signin' })
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const signOut = () => {
    void supabase.auth.signOut()
    setScreen({ name: 'signin' })
  }

  if (screen.name === 'loading') return <div className="popup" aria-busy="true" />

  return (
    <div className="popup">
      <header className="popup__header">
        <Logo label={screen.name === 'capture' ? 'Save to Research Desk' : 'Research Desk'} />
        {screen.name === 'signin' ? null : (
          <div className="popup__header-links">
            <a href={DASHBOARD_URL} target="_blank" rel="noopener noreferrer">
              Dashboard ↗
            </a>
            <button type="button" className="popup__link-button" onClick={signOut} title={email ? `Signed in as ${email}` : undefined}>
              Sign out
            </button>
          </div>
        )}
      </header>

      {screen.name === 'signin' ? <SignInScreen onSignedIn={() => setScreen({ name: 'capture' })} /> : null}
      {screen.name === 'capture' ? <CaptureScreen onSaved={(saved) => setScreen({ name: 'saved', saved })} /> : null}
      {screen.name === 'saved' ? <SavedScreen saved={screen.saved} onSaveAnother={() => setScreen({ name: 'capture' })} /> : null}
    </div>
  )
}
