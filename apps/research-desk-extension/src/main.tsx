import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@socialkit/ui/styles.css'
import './popup.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
