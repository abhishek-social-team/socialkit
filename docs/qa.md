# Phase 7: quality checks

## Automated (run any time from the socialkit folder)
| Command | What it checks | Result (2026-12-04) |
|---|---|---|
| `npm test` | 40 checks of the shared helpers: link safety, tags, social link detection (posts vs feeds), tab-title reading, CSV formula guard, JSON backup, database conversions, starting clients match the SQL | 40/40 pass |
| `npm run test:rls` | 34 privacy checks with two throwaway accounts: tables and screenshot storage (read, change, delete, plant, list, signed links, file type and size) | 34/34 pass |
| `npm run typecheck` / `lint` / `build` | Code correctness and both apps build | pass, 0 warnings |
| `npm audit` | Known security problems in libraries | 0 vulnerabilities |

Also checked by hand:
- No secret keys in the repository; the built extension contains only the publishable key.
- The built extension has no remotely hosted code (no eval, no external scripts).
- Permissions are only `activeTab`, `scripting`, `storage`, `contextMenus`, `clipboardRead`; no host permissions.
  Per Chrome's permission list, only `clipboardRead` shows an install warning ("Read data you copy and paste").
- Social platform pages are never read or fetched; only the link, the tab title and user-initiated screenshots are used.

## Manual checklist (Chrome, about 10 minutes)
Dashboard (http://localhost:5173):
1. Sign out, then sign in with a wrong password: "Wrong email or password."
2. Create account with your existing email: "An account with this email already exists."
3. Library: search, filter by client, type, tag and platform, change the sort.
4. Edit a reference and move it to another client; it shows under the new client.
5. Delete a client that has references: the confirmation says how many; they disappear.
6. Settings > Export: CSV opens correctly in Excel (accents, line breaks); JSON downloads.
7. Make the window narrow (half screen, then phone width): nothing overlaps or is cut off.

Extension:
8. On a chrome:// page (for example chrome://extensions): the popup explains it can't save that page.
9. Turn off Wi-Fi and click Save: "Can't reach the server." Turn Wi-Fi back on and Save works.
10. Sign out in the popup, then sign in again.
11. Save with a screenshot; it shows in the dashboard; delete the reference.

## Findings for Phase 8 (release preparation)
- **Privacy policy and store disclosure are required** by the Chrome Web Store because the extension handles user data
  (sign-in and saved research). It must say what is collected, how it is used, who it is shared with (Supabase as the
  database host; X/YouTube/TikTok receive the post link when a preview is requested) and that use follows the Chrome Web
  Store User Data Policy, including Limited Use.
- **Extension icons** (16, 48, 128 px) are missing; the store requires a 128 px icon.
- **Dashboard hosting**: the popup links to http://localhost:5173. The dashboard needs a free host and the link updated.
- **Email**: "Confirm email" is off for development. Before release: custom SMTP, confirm email back on, and a
  "Forgot password" flow (not built yet; needs email).
- **Supabase settings to tighten**: minimum password length 8 on the server (the dashboard already asks for 8),
  and review Supabase's Security Advisor.
- Fixed during QA: full JSON backups now keep clients with no references; an expired session shows
  "Please sign in again" instead of a technical error.
