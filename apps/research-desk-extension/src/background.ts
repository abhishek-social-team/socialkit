// Background service worker: adds the right-click menu items and opens the
// popup with the clicked selection or link. Chrome starts it only when needed.
import { PENDING_KEY } from './pending.ts'
import type { PendingCapture } from './pending.ts'

const MENU_SELECTION = 'research-desk-save-selection'
const MENU_LINK = 'research-desk-save-link'

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: MENU_SELECTION, title: 'Save selection to Research Desk', contexts: ['selection'] })
    chrome.contextMenus.create({ id: MENU_LINK, title: 'Save link to Research Desk', contexts: ['link'] })
  })
})

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_SELECTION && info.menuItemId !== MENU_LINK) return
  const pending: PendingCapture = {
    kind: info.menuItemId === MENU_LINK ? 'link' : 'selection',
    selectionText: (info.selectionText ?? '').slice(0, 2000),
    linkUrl: info.linkUrl ?? '',
    pageUrl: info.pageUrl ?? tab?.url ?? '',
    pageTitle: tab?.title ?? '',
    tabId: tab?.id ?? null,
    windowId: tab?.windowId ?? null,
    createdAt: Date.now(),
  }
  // Save the details first so the popup finds them, then open the popup.
  void chrome.storage.session.set({ [PENDING_KEY]: pending }).then(() =>
    chrome.action.openPopup().catch(() => {
      // Popup could not open (for example no focused window): open the same
      // screen in a small window instead.
      void chrome.windows.create({ url: chrome.runtime.getURL('index.html'), type: 'popup', width: 380, height: 640 })
    }),
  )
})
