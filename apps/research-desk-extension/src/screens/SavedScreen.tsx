import { Button, buttonClass } from '@socialkit/ui'
import { DASHBOARD_URL } from '../config.ts'
import type { SavedSummary } from './CaptureScreen.tsx'

export function SavedScreen({ saved, onSaveAnother }: { saved: SavedSummary; onSaveAnother: () => void }) {
  return (
    <div className="popup__body popup__body--roomy popup__center">
      <div className="popup__tick" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>
      <h1 className="popup__title" role="status">
        Saved to {saved.clientName}
      </h1>
      <p className="popup__text">{saved.title}</p>
      <div className="popup__stack">
        <a href={DASHBOARD_URL} target="_blank" rel="noopener noreferrer" className={`${buttonClass('primary')} popup__full`}>
          View in dashboard ↗
        </a>
        <Button className="popup__full" onClick={onSaveAnother}>
          Back to the form
        </Button>
        <Button variant="ghost" className="popup__full" onClick={() => window.close()}>
          Close
        </Button>
      </div>
      <p className="popup__preview-note">Preview: saves reach your dashboard once accounts are connected (Phase 4).</p>
    </div>
  )
}
