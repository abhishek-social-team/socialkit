import { useState } from 'react'
import { Logo } from '@socialkit/ui'
import { DASHBOARD_URL } from './config.ts'
import { CaptureScreen } from './screens/CaptureScreen.tsx'
import type { SavedSummary } from './screens/CaptureScreen.tsx'
import { SavedScreen } from './screens/SavedScreen.tsx'
import { SignInScreen } from './screens/SignInScreen.tsx'

// Preview only: remembers "signed in" in this popup's local storage.
// Real sign-in (Supabase, session in chrome.storage) arrives in Phase 4.
const SIGNED_IN_KEY = 'research-desk:preview-signed-in'

type Screen = { name: 'signin' } | { name: 'capture' } | { name: 'saved'; saved: SavedSummary }

export default function App() {
  const [screen, setScreen] = useState<Screen>(() =>
    localStorage.getItem(SIGNED_IN_KEY) === 'yes' ? { name: 'capture' } : { name: 'signin' },
  )

  const signOut = () => {
    localStorage.removeItem(SIGNED_IN_KEY)
    setScreen({ name: 'signin' })
  }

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
            localStorage.setItem(SIGNED_IN_KEY, 'yes')
            setScreen({ name: 'capture' })
          }}
        />
      ) : null}
      {screen.name === 'capture' ? <CaptureScreen onSaved={(saved) => setScreen({ name: 'saved', saved })} /> : null}
      {screen.name === 'saved' ? <SavedScreen saved={screen.saved} onSaveAnother={() => setScreen({ name: 'capture' })} /> : null}
    </div>
  )
}
