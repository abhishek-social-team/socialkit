import { createClient } from '@supabase/supabase-js'

// Connection to the Supabase project. The URL and the PUBLISHABLE key come from
// the .env file (see .env.example). The publishable key is safe in browser code:
// Row Level Security in the database decides what each user can see.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

if (!url || !key) {
  throw new Error('Supabase is not configured: copy .env.example to .env in the socialkit folder and fill it in.')
}

export const supabase = createClient(url, key)
