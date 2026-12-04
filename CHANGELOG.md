# Changelog

## 2026-12-02: Phase 1, development environment
- Verified Git 2.56.1, Node v26.13.1, npm 11.20.0.
- Created repository with README, MIT licence, .gitignore and changelog.
- Decision: npm workspaces monorepo (apps/, packages/, supabase/).
- Decision: capture UI is a toolbar popup, not a side panel, to use `activeTab` correctly.

## 2026-12-04: Phase 1, monorepo root
- Added CLAUDE.md project briefing.
- Added root package.json with npm workspaces (`apps/*`, `packages/*`) and package-lock.json.