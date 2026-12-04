import { createClient } from '@supabase/supabase-js'
import { getSetting, removeSetting, setSetting } from '../storage.ts'

// Connection to the Supabase project (URL + PUBLISHABLE key from the .env file,
// built into the extension; see .env.example). Row Level Security in the
// database decides what each user can see.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

if (!url || !key) {
  throw new Error('Supabase is not configured: copy .env.example to .env in the socialkit folder, then rebuild the extension.')
}

export const supabase = createClient(url, key, {
  auth: {
    // Keep the sign-in session in the extension's own storage (chrome.storage.local),
    // so you stay signed in between popups. Separate from the dashboard's session.
    storage: { getItem: getSetting, setItem: setSetting, removeItem: removeSetting },
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
})
