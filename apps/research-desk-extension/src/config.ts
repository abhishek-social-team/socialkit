// Where "View in dashboard" and "Create account" links go.
// Local development address for now; the real address is set before release.
export const DASHBOARD_URL = 'http://localhost:5173'

// Used only when the popup runs outside Chrome (npm run dev:extension preview),
// where it cannot read a real tab.
export const SAMPLE_PAGE = {
  title: 'How AI is changing enterprise IT services',
  url: 'https://www.linkedin.com/pulse/sample-ai-enterprise-it/',
  selectedText: 'Buyers now expect proof of outcomes in the first conversation, not after the pilot. #B2B',
  ogType: 'article',
  keywords: ['Artificial Intelligence', 'IT Services', 'Enterprise'],
}
