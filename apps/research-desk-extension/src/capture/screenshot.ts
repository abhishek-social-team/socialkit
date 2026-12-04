// Takes a picture of the visible part of the page, only when the user ticks
// "Attach a screenshot". Works with the activeTab permission (Chrome docs:
// tabs.captureVisibleTab needs either <all_urls> or activeTab).

export const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024 // 5 MB

export type ScreenshotResult = { ok: true; dataUrl: string; bytes: number } | { ok: false; error: string }

export async function captureScreenshot(windowId: number | null): Promise<ScreenshotResult> {
  if (typeof chrome === 'undefined' || !chrome.tabs?.captureVisibleTab) {
    return { ok: false, error: 'Screenshots only work inside Chrome.' }
  }
  try {
    const options = { format: 'jpeg' as const, quality: 75 }
    const dataUrl = windowId === null ? await chrome.tabs.captureVisibleTab(options) : await chrome.tabs.captureVisibleTab(windowId, options)
    if (!dataUrl.startsWith('data:image/jpeg;base64,')) return { ok: false, error: 'Chrome returned an unexpected file type.' }
    const bytes = Math.round(((dataUrl.length - 'data:image/jpeg;base64,'.length) * 3) / 4)
    if (bytes > MAX_SCREENSHOT_BYTES) return { ok: false, error: 'The screenshot is larger than 5 MB.' }
    return { ok: true, dataUrl, bytes }
  } catch (error) {
    // Show Chrome's own message: this is how we learn if a permission is missing.
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}
