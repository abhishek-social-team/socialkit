# Supabase setup (database, sign-in, privacy)

Social Research Desk stores its data in [Supabase](https://supabase.com) (Postgres + Auth).

## What is stored
| Table | What | Why |
|---|---|---|
| `clients` | name, industry, website, description | so references can be grouped by client |
| `research_references` | title, link, type, tags, "Why are you saving this?", selected/post text, author, platform, account, post format, source | the research you chose to save |
| Storage bucket `screenshots` (private) | screenshots you chose to attach, in a folder per user | to keep what a post or page looked like |
| Supabase Auth users | email + hashed password | to sign you in |

Nothing else: no browsing history, cookies or social media account data.

## Privacy rules (Row Level Security)
RLS is on for both tables. A signed-in user can only read, add, change and delete
their own rows; signed-out visitors get no access. A reference can only point at
one of its owner's own clients. Deleting a client deletes its references.

Screenshots: private bucket, JPEG/PNG only, 5 MB max. Each user can only view, add, replace or
delete files in their own folder (`<user id>/...`); the dashboard shows them through 1-hour signed links.
Deleting a reference, a client or all data also deletes the screenshot files.

Check it any time with `npm run test:rls` (34 checks with two throwaway accounts, tables and storage).

## Setting up your own project
1. Create a free Supabase project.
2. Authentication > Sign In / Providers: for development, switch off "Confirm email"
   (Supabase's built-in email only reaches your own team). Set up custom SMTP and
   switch it back on before a public release.
3. SQL Editor > New query: paste `supabase/migrations/20261204000000_initial_schema.sql` and Run,
   then do the same with `supabase/migrations/20261204010000_screenshots.sql`.
   The `add_starting_clients` trigger gives each new account the Ethinos team's clients;
   edit or drop it for your own install.
4. Copy `.env.example` to `.env` in the main folder and fill in the Project URL and the
   **publishable** key (Project Settings > API Keys). Never use the secret / service_role key.
5. Rebuild the extension (`npm run build:extension`) so it picks up the settings.
