// Where "View in dashboard", "Create account" and "Privacy policy" links go.
// Set VITE_DASHBOARD_URL in .env to the hosted dashboard (Cloudflare Pages) before
// building a release; otherwise the local development address is used.
export const DASHBOARD_URL = ((import.meta.env.VITE_DASHBOARD_URL as string | undefined) || 'http://localhost:5173').replace(/\/+$/, '')

// Used only when the popup runs outside Chrome (npm run dev:extension preview),
// where it cannot read a real tab.
export const SAMPLE_PAGE = {
  title: 'How AI is changing enterprise IT services',
  url: 'https://www.linkedin.com/pulse/sample-ai-enterprise-it/',
  selectedText: 'Buyers now expect proof of outcomes in the first conversation, not after the pilot. #B2B',
  ogType: 'article',
  keywords: ['Artificial Intelligence', 'IT Services', 'Enterprise'],
}
