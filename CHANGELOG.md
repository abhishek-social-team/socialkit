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