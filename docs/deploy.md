# Putting the dashboard online (Cloudflare Pages, free)

The dashboard is a static website, so Cloudflare Pages can host it for free. Each time new code is
pushed to GitHub (`main`), Cloudflare rebuilds and updates the site automatically.

## One-time setup (about 5 minutes)
1. Sign up at https://dash.cloudflare.com (free plan).
2. Go to **Workers & Pages > Create**, choose **Pages**, then **Connect to Git** and pick the
   `socialkit` GitHub repository (allow Cloudflare to access it when GitHub asks).
3. Build settings:
   - Project name: `research-desk` (the site becomes `https://research-desk.pages.dev`, or similar if taken)
   - Production branch: `main`
   - Framework preset: **None**
   - Build command: `npm run build -w @socialkit/research-desk-dashboard`
   - Build output directory: `apps/research-desk-dashboard/dist`
   - Root directory: leave empty
4. **Environment variables** (Variables and Secrets), both as plain text:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = your publishable key (never the secret key)
5. Click **Save and Deploy** and wait for "Success".

## After the first deploy
- Supabase > Authentication > URL Configuration: set **Site URL** to the new address.
- Put the address in `.env` as `VITE_DASHBOARD_URL=https://...pages.dev`, then rebuild the extension
  (`npm run build:extension`) so its "Dashboard", "Create account" and "Privacy policy" links point online.
- The privacy policy is then at `https://...pages.dev/privacy` (used in the Chrome Web Store listing).

`apps/research-desk-dashboard/public/_redirects` makes addresses like `/privacy` and `/client/...` open the app.
