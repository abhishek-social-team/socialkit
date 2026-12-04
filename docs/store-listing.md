# Chrome Web Store listing: Social Research Desk

Everything to paste into the Chrome Web Store Developer Dashboard. Visibility: **Unlisted**
(only people with the link can install; can be switched to Public later for other agencies).

## Package
- Build the upload file: `npm run package:extension` creates `apps/research-desk-extension/research-desk-extension.zip`.
- Before building a release, set `VITE_DASHBOARD_URL` in `.env` to the hosted dashboard address.

## Store listing tab
**Name:** Social Research Desk

**Summary (max 132 characters):**
Save research from any page or social post to a client, note why it matters, and find it again in your dashboard.

**Description:**
Social Research Desk is a research notebook for social media managers who handle several clients.

Found something useful while researching? Click the icon, pick the client, add why you're saving it, and it's in your library.

- Articles and web pages: the title, link, highlighted text and suggested tags are filled in for you to check.
- Social posts (LinkedIn, X, Instagram, Facebook, TikTok, YouTube, Threads): paste or copy a post link and the platform, account and format are filled in. Optionally attach a screenshot of the post.
- "Why are you saving this?" note on every item, so you remember the insight, not just the link.
- Right-click any selection or link to save it.
- A web dashboard to search, filter by client, type, tag and platform, edit, and export to CSV or JSON.

Privacy first: nothing is saved until you click Save. The extension never reads social media pages or uses your social accounts, and never collects browsing history. Your research is private to your account.

**Category:** Productivity (Workflow & Planning)
**Language:** English

**Graphics:**
- Store icon: `apps/research-desk-extension/public/icons/icon-128.png` (128 x 128).
- Screenshots: 1 to 5 at 1280 x 800 (popup on an article, popup with a LinkedIn post, dashboard library, detail view with screenshot). To be captured from the real apps.
- Promo tiles (440 x 280 small, 1400 x 560 marquee): add if the form marks them required.

## Privacy practices tab
**Single purpose:**
Save web pages and social media posts the user chooses, attached to a client with the user's note, and organise them in a private research library.

**Permission justifications:**
- `activeTab`: Read the title, link and highlighted text of the current tab, and take a screenshot of it, only when the user clicks the extension's icon or right-click menu.
- `scripting`: Run a one-time script in the current tab, after the user clicks the icon, to read the page title, highlighted text and public metadata (description, author, keywords). Never run on social media sites.
- `storage`: Keep the user's sign-in session and two preferences (last client used, last post link saved) on the device.
- `contextMenus`: Add "Save selection to Research Desk" and "Save link to Research Desk" to the right-click menu.
- `clipboardRead`: When the popup opens, check once whether the user just copied a social media post link, so they don't have to paste it. Anything else on the clipboard is ignored and never stored or sent.

**Remote code:** No, I am not using remote code. (All code is bundled in the package.)

**Data usage (tick these):**
- Personally identifiable information: email address (account sign-in).
- Authentication information: password and sign-in session.
- Website content: page titles, links, highlighted text, notes and screenshots the user chooses to save.

Do **not** tick: health, financial, personal communications, location, web history, user activity.

**Certify all three:**
- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

**Privacy policy URL:** `https://<your-dashboard-address>/privacy`

## Account
- Chrome Web Store developer account: one-time US$5 registration fee (Google).
- Publisher: Ethinos Digital Marketing. A contact email must be set on the account and in
  `apps/research-desk-dashboard/src/pages/PrivacyPage.tsx` (CONTACT_EMAIL).
