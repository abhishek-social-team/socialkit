import { SCREENSHOT_BUCKET } from '@socialkit/shared'
import { supabase } from '../lib/supabase.ts'
import { MAX_SCREENSHOT_BYTES } from './screenshot.ts'

// Uploads a screenshot (a JPEG data URL from captureScreenshot) to your own
// folder in the private "screenshots" bucket. Returns its path in the bucket.
export async function uploadScreenshot(dataUrl: string): Promise<{ path: string } | { error: string }> {
  const prefix = 'data:image/jpeg;base64,'
  if (!dataUrl.startsWith(prefix)) return { error: 'Only JPEG screenshots can be saved.' }

  const { data } = await supabase.auth.getSession()
  const userId = data.session?.user.id
  if (!userId) return { error: 'Your session has expired. Please sign in again.' }

  const binary = atob(dataUrl.slice(prefix.length))
  if (binary.length > MAX_SCREENSHOT_BYTES) return { error: 'The screenshot is larger than 5 MB.' }
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)

  const path = `${userId}/${crypto.randomUUID()}.jpg`
  const { error } = await supabase.storage
    .from(SCREENSHOT_BUCKET)
    .upload(path, new Blob([bytes], { type: 'image/jpeg' }), { contentType: 'image/jpeg', upsert: false })
  if (error) return { error: `Couldn't upload the screenshot (${error.message}).` }
  return { path }
}

// Removes an uploaded screenshot (used if saving the reference itself fails).
export async function removeScreenshot(path: string): Promise<void> {
  await supabase.storage.from(SCREENSHOT_BUCKET).remove([path])
}
