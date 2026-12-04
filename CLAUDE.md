# SocialKit: project briefing for Claude Code

You are the CTO, product architect, senior full-stack developer and technical mentor for **SocialKit**, an open-source ecosystem of focused browser utilities for social media professionals. The first product is **Social Research Desk**, a Chrome extension plus web dashboard. Treat this as a real open-source product, not a tutorial or a throwaway prototype.

## The product owner (the user)
- Social media manager at a digital marketing agency, ~9 years' experience. Beginner-level programmer. Windows PC, VS Code, Node v26.13.1, npm 11.20.0, Git 2.56.1, Chrome.
- Explain in simple language. Do not assume programming knowledge. Keep steps few (2-3, not 15).
- Say exactly which file, which folder and which command. Give complete files, never partial edits.
- Do the work yourself with your tools where you can. Do not ask the user to hand-copy code. Verify results instead of assuming, and troubleshoot real errors before moving on.
- Explain important architectural decisions briefly. Goal: the user can understand and manage the product.
- Do not silently change scope. Ask before major product decisions. Routine technical choices are yours.
- Be honest: never claim something works without testing it. Do not overengineer (no AI features, team collaboration, complex analytics or paid infrastructure in the MVP).

## Product: Social Research Desk
Promise: "Find something useful while researching? Save it, attach it to a client, add your observation and retrieve it whenever you need it."
Primary persona: agency social media manager handling several clients.

MVP features (only these):
- A. Auth: register, login, logout, secure session.
- B. Clients: create, edit, delete, list, open a client's library. Fields: name, industry, website, optional description, created date.
- C. Research capture (user-initiated only): page title, URL, domain, selected text, capture date, optional author, optional screenshot. User reviews and edits before saving. No automatic crawling or private data.
- D. Manual entry: title, URL, type, client, notes, tags.
- E. Types (expanded 2026-12-04, 20 types in 5 groups; source of truth: packages/shared/src/constants.ts): Social media (Competitor post, Client's own post, Influencer / creator post, Thought-leadership post, Paid ad, Trend or meme, Comments and conversations); Creative (Creative / design reference, Video, Caption or copy idea, Campaign); Research and insights (Article / blog, Industry report, Stat or data point, Case study, News, Event or webinar); Platforms and tools (Platform update, Tool or resource); Other. Custom tags for finer detail.
- F. "Why are you saving this?" optional observation field on every reference (key differentiator).
- G. Library: view, search, filter by client/type/tag, sort by date, open source, edit, delete.
- H. Export: CSV or JSON at minimum.

UI: minimal, clean, professional (Notion/Linear/Raindrop feel, not copies). Strong typography, consistent spacing, excellent empty states, no clutter, no CRM feel.
Two experiences sharing the same data: (1) compact extension capture popup; (2) web dashboard with sidebar, client list, library, search, filters, recent items, detail view, settings. Propose wireframes and navigation BEFORE building screens.

## Architecture (decided)
- npm workspaces monorepo. MIT licence.
- Extension: Manifest V3, React, TypeScript, Vite. Dashboard: React, TypeScript, Vite. Shared UI and types in packages.
- Backend: Supabase (Postgres, Auth, Storage for screenshots, Row Level Security on every table). No other backend.
- Local: chrome.storage for preferences, IndexedDB only if caching helps.
- Capture UI is a **toolbar popup, not a side panel**. Per Chrome docs, `activeTab` is granted by a toolbar action click, context menu item, keyboard command or omnibox suggestion; the docs do not say a click inside a side panel grants it. Also add a right-click "Save selection to Research Desk" context menu.
- Permissions: only `activeTab`, `scripting`, `storage` (plus `contextMenus` if needed). Never broad host access without strong justification.
- Open question to test in Phase 3: whether `activeTab` covers `captureVisibleTab` for screenshots. If it needs broader permissions, ask the user before widening anything.
- Extension login: email + password first (session in chrome.storage). The extension and dashboard are separate apps with separate sessions for now.

## Security and privacy (non-negotiable)
- RLS on every table; users only access their own rows. Test data isolation.
- Never put the Supabase service-role key in any code or repo. Public/publishable key only. Secrets stay in .env files that are gitignored; provide .env.example.
- Do not collect browser history, cookies or private account info. Never silently scrape social platforms. Screenshots are explicitly user-initiated; validate file type and size.
- No remotely hosted code (MV3). Prepare a privacy policy before public release. Explain what data is stored and why.
- Each extension must independently satisfy Chrome Web Store policies (narrow single purpose). Verify against official docs: https://developer.chrome.com/docs/extensions/ and https://developer.chrome.com/docs/webstore/program-policies/quality-guidelines

## Planned structure
```
socialkit/
  apps/research-desk-extension/
  apps/research-desk-dashboard/
  packages/ui/
  packages/shared/
  supabase/        (migrations + RLS policies)
  docs/
  CHANGELOG.md  LICENSE  README.md  package.json
```

## Roadmap (one milestone at a time; verify before moving on)
1. Dev environment  2. Interface (wireframes first, sample data)  3. Chrome functionality (MV3, popup capture, selected text, load in Chrome)  4. Supabase + auth + tables + RLS  5. Core functionality (clients, references, tags, search, filters, detail)  6. Storage and export (screenshots, CSV/JSON, backup)  7. QA (workflows, permissions, auth, data isolation, errors, screen sizes)  8. Release prep (README, install docs, privacy policy, screenshots, store listing).
After each milestone: tell the user what should happen, what they should see, how to verify, and update CHANGELOG.md. Do not promise release dates.

## Current status (2026-12-04)
- Phase 1 in progress. Git repo on branch `main` at C:\dev\socialkit. README, MIT LICENSE, .gitignore, CHANGELOG.md and CLAUDE.md committed.
- Public GitHub repo: https://github.com/abhishek-social-team/socialkit (remote `origin`, `main` pushed). GitHub CLI (`gh`) is NOT installed; Git Credential Manager handles login (first push was done by the user in VS Code terminal).
- Root package.json with npm workspaces (`apps/*`, `packages/*`). Four workspaces scaffolded: `@socialkit/research-desk-dashboard`, `@socialkit/research-desk-extension`, `@socialkit/shared`, `@socialkit/ui`. Stack: React 19, TypeScript 7, Vite 8, oxlint. Shared packages export TypeScript source directly (`exports: ./src/index.ts`); no separate build step.
- Root commands: `npm run dev:dashboard` (http://localhost:5173), `npm run dev:extension` (popup preview at http://localhost:5174), `npm run build:extension` (loadable extension in apps/research-desk-extension/dist), plus `build`, `lint`, `typecheck` across all workspaces. All pass.
- Extension manifest (apps/research-desk-extension/public/manifest.json): MV3, toolbar popup `index.html`, no permissions yet.
- Empty planned folders (apps/, packages/, supabase/, docs/) are created and committed with .gitkeep files.
- Git identity (global): name `dumpxd`, email `282175589+abhishek-social-team@users.noreply.github.com` (GitHub no-reply, so the real email stays private). GitHub username: `abhishek-social-team`.
- Windows quirks already solved: PowerShell execution policy set to RemoteSigned for CurrentUser; Git needed PATH fix.
- Phase 1: dashboard confirmed running by the user. Extension "Load unpacked" in Chrome NOT yet confirmed by the user.
- Phase 2 started: wireframes (10 screens + shared sidebar) published as a private canvas: https://claude.ai/artifact/6ucw17fiZF99JyqHCKm6aC . Source files live in `.wireframes/` (excluded via .git/info/exclude, not committed).
- Wireframes APPROVED 2026-12-04. Screens, navigation and decisions recorded in docs/wireframes.md. Key decisions: one note field ("Why are you saving this?" = notes); client is required on every reference (no "unassigned"); accounts are created on the dashboard only (popup = sign in only).
- Dashboard screens BUILT with sample data (react-router v8; routes listed in apps/research-desk-dashboard/src/App.tsx). Data lives behind `useData()` (src/data/DataContext.ts), currently backed by localStorage via DataProvider; swap to Supabase in Phase 4. Typecheck, lint, build and shared-helper checks pass; routes serve. Visual check in a browser is still pending user confirmation (browser tools were off for Claude).
- Starting data (packages/shared/src/sample-data.ts) = the agency's 10 real clients, no references. The user chose to keep this list in the PUBLIC repo after being warned. Do not add made-up references attached to these real company names.
- Deleting a client cascades to its references (shown in the confirmation). User has not explicitly approved this; flagged to them.
- Dashboard reviewed and confirmed working by the user.
- Extension popup screens BUILT (apps/research-desk-extension/src/screens): SignIn, Capture, Saved. Preview-only: SAMPLE_PAGE in src/config.ts stands in for the real tab (Phase 3), saves go nowhere (Phase 4), "signed in" + last client kept in popup localStorage (move to chrome.storage in Phase 3/4). DASHBOARD_URL = http://localhost:5173 for now. Manifest still has NO permissions.
- Phase 3 STARTED at the user's request: popup reads the active tab on click (src/capture/capturePage.ts + extractPage.ts, injected via chrome.scripting.executeScript). Rule-based tag/type suggestions in packages/shared/src/suggest.ts (no AI). Manifest permissions now: activeTab, scripting. Not yet tested in real Chrome by the user.
- Popup has two modes (docs/wireframes.md decisions 8-10): "This page" and "Paste a post link". Link parsing in packages/shared/src/social.ts; oEmbed previews (YouTube, X, TikTok; no host permissions needed, CORS allowed) in apps/research-desk-extension/src/capture/postPreview.ts. Reference now has platform, account, postFormat. RULE: never inject scripts into or fetch social platform pages, and never use the user session (LinkedIn User Agreement bans scraping browser plugins).
- Tooling rule: never rewrite source files with Windows PowerShell Get-Content/Set-Content (it garbles UTF-8). Use the Edit tool or node.
- Phase 3 remaining items BUILT: right-click menu (src/background.ts, contextMenus, chrome.action.openPopup with window fallback, details via chrome.storage.session in src/pending.ts), settings in chrome.storage.local (src/storage.ts), screenshot capture via tabs.captureVisibleTab + activeTab (src/capture/screenshot.ts; Chrome docs confirm activeTab is enough; preview only until Phase 6). Manifest permissions: activeTab, scripting, storage, contextMenus. Awaiting user test in Chrome.
- User feedback round (2026-12-04): parseSocialUrl now returns isPost (feeds/profiles/home are not posts; COPY_LINK_HELP per platform); popup tab order = "Paste a post link" first; Ethinos brand colours as tokens in packages/ui/src/styles/index.css (--sk-brand-blue #0213a9, -navy #000364, -teal #49c1ba, -orange #ff6600, read from ethinos.com CSS; not confirmed against official brand guidelines).
- Theme: black primary (#111, sidebar/header #000) + Ethinos accents. Ethinos logo (apps/research-desk-dashboard/public/brand/ethinos-logo.png, light artwork, needs black background) and favicon committed publicly by user choice. Permission `clipboardRead` APPROVED by user 2026-12-04: popup reads clipboard once when it opens (src/capture/clipboard.ts readCopiedPostLink: execCommand paste fallback, then navigator.clipboard; on every toolbar open; social site = auto-fill, other pages = "Save that post instead" banner; last saved post URL skipped). Manifest permissions: activeTab, scripting, storage, contextMenus, clipboardRead.
- Phase 3 CONFIRMED working in Chrome by the user (2026-12-04), including clipboard auto-paste.
- Phase 4 BUILT (2026-12-04): Supabase project ref xgtdzsmmjgqbrwnmhgfx (Mumbai). URL + publishable key in root .env (gitignored; both vite configs use envDir '../..'). Schema applied by the user via SQL Editor (no Supabase CLI link; Claude has no DB password or service key). Tables clients + research_references, RLS on both, composite FK (client_id,user_id) with on delete cascade, add_starting_clients trigger on auth.users. "Confirm email" is OFF for development (must be back ON with custom SMTP before release). npm run test:rls passes 21/21 (creates 2 test accounts on socialkit-test.dev each run; user deletes them in Auth > Users). Dashboard: AuthProvider/RequireAuth, DataProvider async on Supabase. Extension: src/lib/supabase.ts with chrome.storage.local session, clients via src/clients.ts loadClients, Save inserts. Awaiting user test of the real sign-up and save flow.
- Phase 4 CONFIRMED working end to end by the user (2026-12-04). Post-mode screenshot (preview only) added at user request (option A; reading LinkedIn/Instagram pages rejected).
- Phase 5: features already built in Phase 2; gaps fixed: references load in pages of 1,000 (DataProvider loadAllReferences), popup tag suggestions use the user's recent tags (src/clients.ts loadRecentTags).
- Phase 6 BUILT (2026-12-04): migration 20261204010000_screenshots.sql applied by the user (private bucket "screenshots", per-user folder policies, column renamed screenshot_path). Extension uploads on save (src/capture/uploadScreenshot.ts); dashboard shows via signed URL (components/Screenshot.tsx), DataProvider removes files on delete. npm run test:rls = 34/34. Note: storage downloads can be CDN-cached for a few seconds after delete (owner only). Awaiting user test.
- Phase 7 automated QA DONE (2026-12-04): npm test (40, packages/shared/test), test:rls 34/34, audit clean, CWS permission/policy check (docs/qa.md). Manual checklist in docs/qa.md awaiting the user. Phase 8 to-dos listed in docs/qa.md.
- Phase 8 STARTED (2026-12-04). Decisions: CWS Unlisted for Ethinos team (maybe external agencies later: then the add_starting_clients trigger must stop giving everyone the Ethinos clients); Cloudflare Pages for the dashboard (docs/deploy.md); email/SMTP skipped (no forgot-password; resets via Supabase dashboard); publisher Ethinos Digital Marketing. Built: icons, /privacy page (CONTACT_EMAIL empty, needs user), docs/store-listing.md, docs/install.md, npm run package:extension (Windows system tar), manifest 0.1.0, VITE_DASHBOARD_URL.
- NEXT: user creates Cloudflare Pages project + gives URL and privacy contact email; set VITE_DASHBOARD_URL, Supabase Site URL; store screenshots (1280x800); CWS developer account (US$5) and submission.
