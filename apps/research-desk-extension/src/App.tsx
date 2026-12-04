import { useEffect, useState } from 'react'
import { Logo } from '@socialkit/ui'
import { DASHBOARD_URL } from './config.ts'
import { CaptureScreen } from './screens/CaptureScreen.tsx'
import type { SavedSummary } from './screens/CaptureScreen.tsx'
import { SavedScreen } from './screens/SavedScreen.tsx'
import { SignInScreen } from './screens/SignInScreen.tsx'
import { SETTINGS, getSetting, removeSetting, setSetting } from './storage.ts'

// Preview only: remembers "signed in" in the extension's own storage.
// Real sign-in (Supabase session) arrives in Phase 4.
type Screen = { name: 'loading' } | { name: 'signin' } | { name: 'capture' } | { name: 'saved'; saved: SavedSummary }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'loading' })

  useEffect(() => {
    getSetting(SETTINGS.signedIn).then((value) => setScreen(value === 'yes' ? { name: 'capture' } : { name: 'signin' }))
  }, [])

  const signOut = () => {
    void removeSetting(SETTINGS.signedIn)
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
            <button type="button" className="popup__link-button" onClick={signOut}>
              Sign out
            </button>
          </div>
        )}
      </header>

      {screen.name === 'signin' ? (
        <SignInScreen
          onSignedIn={() => {
            void setSetting(SETTINGS.signedIn, 'yes')
            setScreen({ name: 'capture' })
          }}
        />
      ) : null}
      {screen.name === 'capture' ? <CaptureScreen onSaved={(saved) => setScreen({ name: 'saved', saved })} /> : null}
      {screen.name === 'saved' ? <SavedScreen saved={screen.saved} onSaveAnother={() => setScreen({ name: 'capture' })} /> : null}
    </div>
  )
}
