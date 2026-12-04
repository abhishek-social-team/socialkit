# SocialKit

Practical, open-source browser tools for people who work in social media.

> Make social media work easier, not become another platform to manage.

## Products

| Product | Status |
|---|---|
| **Social Research Desk**: save, organise and retrieve social media research | In development |

## Status

Early development. Nothing is ready to install yet.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill in your Supabase project (see [docs/supabase.md](docs/supabase.md)).
3. `npm run dev:dashboard` (http://localhost:5173) and `npm run build:extension`, then load `apps/research-desk-extension/dist` in Chrome (chrome://extensions > Developer mode > Load unpacked).

## Documentation
- [Team guide: getting started](docs/install.md)
- [Supabase setup and privacy rules](docs/supabase.md)
- [Putting the dashboard online](docs/deploy.md)
- [Chrome Web Store listing](docs/store-listing.md)
- [Quality checks](docs/qa.md)
- [Screens and decisions](docs/wireframes.md)
- Privacy policy: the `/privacy` page of the dashboard

## Licence

MIT. See [LICENSE](LICENSE).