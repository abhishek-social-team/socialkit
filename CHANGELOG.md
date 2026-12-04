# Changelog

## 2026-12-02: Phase 1, development environment
- Verified Git 2.56.1, Node v26.13.1, npm 11.20.0.
- Created repository with README, MIT licence, .gitignore and changelog.
- Decision: npm workspaces monorepo (apps/, packages/, supabase/).
- Decision: capture UI is a toolbar popup, not a side panel, to use `activeTab` correctly.

## 2026-12-04: Phase 1, monorepo root
- Added CLAUDE.md project briefing.
- Added root package.json with npm workspaces (`apps/*`, `packages/*`) and package-lock.json.
- Published the repository on GitHub: https://github.com/abhishek-social-team/socialkit
- Scaffolded the dashboard and Chrome extension apps (React 19, TypeScript 7, Vite 8, oxlint), based on the official create-vite react-ts template.
- Added shared packages: `@socialkit/shared` (product name, reference types) and `@socialkit/ui` (placeholder component).
- Extension has a Manifest V3 `manifest.json` with a toolbar popup and no permissions yet (added in Phase 3 when needed).
- Verified: typecheck, lint and build pass for all workspaces; dashboard dev server serves on http://localhost:5173.

## 2026-12-04: Phase 2, interface
- Wireframes for 10 screens (dashboard and extension popup) and navigation approved. See docs/wireframes.md.
- Decision: one note field ("Why are you saving this?") instead of separate notes and observation fields.
- Decision: every reference must belong to a client.
- Decision: accounts are created on the dashboard; the extension popup only signs in.
- Built the dashboard screens with sample data: library (search, filters by client/type/tag, sort), reference detail beside the list, add/edit reference, clients (add, edit, delete), settings with working CSV/JSON export, first-visit welcome, sign in (preview only).
- Shared UI kit in `@socialkit/ui`: design tokens, Inter font bundled locally, buttons, fields, badge, empty state, confirmation dialog.
- Shared logic in `@socialkit/shared`: data types, sample data, tag/URL helpers (non-web links such as `javascript:` are rejected), CSV export with spreadsheet-formula protection, JSON export.
- Decision: deleting a client also deletes its references (a reference must always have a client). The confirmation dialog shows how many will be deleted.
- Sample data is kept in the browser's localStorage until Supabase is connected (Phase 4).
- Replaced the made-up sample clients with the agency's 10 real clients (Amazon Ads, Capgemini India, Ankit Jindal, GDAI, Kirloskar Electric, Ester Industries, Experian India, Crown Information Management, Mastek, Nasscom). Their libraries start empty; no made-up references. Storage key bumped to v2 so browsers pick up the new list.
- Expanded reference types from 7 to 20, in 5 groups (Social media, Creative, Research and insights, Platforms and tools, Other). Type dropdowns show group headings. New references default to "Competitor post". See docs/wireframes.md.
- Built the extension popup screens: sign in (sign-in only, link to create an account on the dashboard), review and save (title, selected text, client, grouped type, tags, "Why are you saving this?"), saved confirmation. Uses the shared UI kit and the same client list and types as the dashboard.
- Popup preview limits: shows a made-up sample page (real page capture is Phase 3), saves are not stored yet (Phase 4), screenshot checkbox disabled (coming soon). The popup remembers the last client you saved to.
- Moved the grouped type dropdown (`TypeOptions`) into `@socialkit/ui` so both apps share it; removed the old placeholder component.
- Verified the built extension loads no remote code or fonts (Inter is bundled).

## 2026-12-04: Phase 3, Chrome functionality (started)
- The popup now reads the page you are on when you click the icon: title, link, highlighted text, author, and the page's own keywords/topic tags.
- Suggested tags shown as tap-to-add chips (from page keywords and #hashtags in highlighted text; generic words and the site's own name are filtered out; max 8). Suggested type for articles and videos. Everything stays editable before saving.
- Clear messages when a page can't be read (Chrome pages, Web Store) or only partly read.
- Extension permissions added: `activeTab` and `scripting` (both pre-approved in the project brief). The page is only read after the user clicks the icon.
- Tags with spaces are now saved with hyphens (for example "cloud computing" → #cloud-computing).
- Popup has two modes: "This page" (now shows the full, editable URL) and "Paste a post link" for social posts. Platform, account and format are worked out from the link; YouTube and X add title, account and thumbnail from their official public preview services. One-tap post format chips. No new Chrome permissions were needed (those services allow extensions to ask them directly).
- The extension never reads LinkedIn, X, Instagram or other social pages, and never uses the logged-in session. On a social post it switches to post mode with the link filled in.
- New reference fields: platform, account, post format. Shown in the dashboard (rows, detail, edit form, platform filter) and in the CSV export.
- Right-click menu: "Save selection to Research Desk" (highlighted text) and "Save link to Research Desk" (any link; social post links open post mode). Opens the popup pre-filled, or a small window if Chrome cannot open the popup.
- Screenshots: "Attach a screenshot of the visible page" now captures a JPEG preview (max 5 MB). Chrome docs confirm captureVisibleTab works with activeTab, so no broad permission is needed. Not stored yet (Phase 6).
- Popup settings (signed in, last client) moved to chrome.storage.local; right-click details passed via chrome.storage.session.
- Extension permissions now: activeTab, scripting, storage, contextMenus (all pre-approved in the brief). Added a background service worker for the right-click menu.
- Social links: feeds, home pages and profiles (for example x.com/home) are no longer treated as posts. The popup only fills in a single post's link, shows how to copy a post link on that platform, and warns if a feed or profile link is pasted.
- Popup tabs reordered: "Paste a post link" first, "This page" second. Articles still open on "This page" automatically.
- Ethinos brand colours (deep blue #0213a9, navy #000364, teal #49c1ba, orange #ff6600, taken from ethinos.com): navy dashboard sidebar and popup header, blue buttons and links, orange "New reference" button and active-tab marker, teal accents.
- Black is now the main theme colour (Ethinos black): black sidebar, popup header and buttons; blue, teal and orange stay as accents.
- Dashboard shows the Ethinos logo (sidebar and sign-in page) and the Ethinos favicon. Committed to the public repo at the user's request.
- Popup on a social feed: if you have just copied a single post's link, it is pasted and loaded automatically. Adds the `clipboardRead` permission (approved by the user 2026-12-04); the clipboard is read once when the popup opens on a social site, and only a social post link is used.
- Fixed: the clipboard auto-paste rejected every link (a typo made it refuse any text containing the letter "s"). Clipboard reading now also uses a second method that works before the popup has focus.
- Copied post links: on a social site the copied post loads automatically (it wins over the post open in the tab). On other pages "This page" opens as usual, with a "Save that post instead" banner. The post you saved last is not filled in again.
- Fixed garbled characters (for example "Â·") in two dashboard files, caused by a Windows PowerShell text-encoding problem in an earlier change.

## 2026-12-04: Phase 4, Supabase, sign-in and privacy
- Database (supabase/migrations/20261204000000_initial_schema.sql): `clients` and `research_references` tables with length and link checks, one client name per user, and every new account starting with the 10 agency clients.
- Row Level Security on both tables: users only see and change their own rows; signed-out visitors are refused. A reference can only belong to one of its owner's clients. Deleting a client deletes its references (approved by the user).
- Privacy test `npm run test:rls`: 21 checks with two separate test accounts, all passing.
- Dashboard: real sign-in and account creation (Supabase Auth), pages need sign-in, all data comes from and is saved to Supabase, error banners when something fails, real email and sign out. Settings: "Add starting clients" and "Delete all my data" replace the preview tools.
- Extension: real sign-in (session kept in chrome.storage.local), clients loaded from your account, Save writes to your account, "View in dashboard" opens the saved item. Built bundle checked: no remote code, only the publishable key.
- Settings live in a git-ignored `.env` (see .env.example and docs/supabase.md). Email confirmation is off for development; switch it back on with proper email before public release.
- Post mode: "Attach a screenshot of the post" when the popup is opened on a social site (user chose this over reading LinkedIn/Instagram pages). LinkedIn: activity-only links no longer fill Posted by with junk; lnkd.in short links recognised; on a post's own page the tab title ("Name on LinkedIn: text") fills Posted by and Post text.

## 2026-12-04: Phase 5, core functionality
- Phase 4 confirmed working end to end by the user (sign-up, extension sign-in, save, view in dashboard).
- Most of Phase 5 (clients, references, tags, search, filters, detail view) was built in Phase 2 and now runs on Supabase. Gaps fixed:
  - The dashboard loads references in pages of 1,000, so it no longer stops at Supabase's 1,000-row limit.
  - Popup tag suggestions now prefer your own tags (from your 300 most recent references).

## 2026-12-04: Phase 6, screenshot storage
- Private Supabase Storage bucket `screenshots` (supabase/migrations/20261204010000_screenshots.sql): one folder per user, JPEG/PNG only, 5 MB max; storage rules let users touch only their own folder. References now store `screenshot_path` (renamed from screenshot_url), checked to point inside the owner's folder.
- Extension: ticking "Attach a screenshot" uploads it on Save; if saving the reference fails, the uploaded file is removed.
- Dashboard: the detail panel shows the screenshot (temporary signed link; click for full size). Deleting a reference, client or all data also deletes screenshot files.
- Privacy test extended to 34 checks (13 for screenshots), all passing.
- Export: CSV and JSON include every reference field; screenshot images are not included in exports (they are private files).

## 2026-12-04: Phase 7, quality checks
- Added `npm test`: 40 automated checks of the shared helpers (all pass). Privacy test `npm run test:rls`: 34/34. Typecheck, lint, build pass; `npm audit` finds 0 vulnerabilities; no secrets in the repo; built extension has no remote code.
- Checked permissions against Chrome's official permission list and Web Store policies (narrowest permissions; only clipboardRead shows an install warning).
- Fixed: full JSON backup now keeps clients that have no references; expired sessions show "Please sign in again".
- Results, a 10-minute manual checklist and the release to-do list (privacy policy, store disclosure, icons, dashboard hosting, email + password reset, Supabase settings) are in docs/qa.md.

## 2026-12-04: Phase 8, release preparation (in progress)
- Extension icons (16/32/48/128 px): white Ethinos "e" on a black tile, cut from the high-resolution logo.
- Decisions (user): Chrome Web Store, Unlisted, for the Ethinos team first (may open to other agencies later); dashboard on Cloudflare Pages; email sending skipped for now (password resets done in Supabase); Ethinos Digital Marketing as publisher.
- Public privacy policy page at /privacy (linked from sign-in, Settings and the extension sign-in screen), covering what is stored, what the extension reads and when, who data is shared with, deletion, and the Chrome Web Store Limited Use statement. Contact email still to be added.
- Cloudflare Pages ready: `_redirects` for app addresses; docs/deploy.md. Extension links use VITE_DASHBOARD_URL from .env.
- docs/store-listing.md (listing text, permission justifications, data disclosures), docs/install.md (team guide), `npm run package:extension` builds the store zip. Extension version 0.1.0.

