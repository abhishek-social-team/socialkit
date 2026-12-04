// Made-up sample data used until Supabase is connected (Phase 4).
import type { ResearchData } from './types.ts'

export function createSampleData(): ResearchData {
  return {
    clients: [
      { id: 'c-bloom', name: 'Bloom Skincare', industry: 'Beauty', website: 'https://bloomskincare.example', description: 'Clean skincare brand, mostly Instagram and TikTok.', createdAt: '2026-10-12T09:00:00Z' },
      { id: 'c-harbor', name: 'Harbor Coffee Co.', industry: 'Food and drink', website: 'https://harborcoffee.example', description: 'Specialty coffee roaster with three cafés.', createdAt: '2026-11-03T09:00:00Z' },
      { id: 'c-peak', name: 'Peak Fitness', industry: 'Fitness', website: 'https://peakfitness.example', description: '', createdAt: '2026-11-20T09:00:00Z' },
    ],
    references: [
      { id: 'r-1', clientId: 'c-harbor', title: 'Reel: 3 ways to brew cold coffee at home', url: 'https://www.instagram.com/reel/sample-cold-brew/', type: 'Competitor post', tags: ['reels', 'how-to'], why: 'Strong hook in the first 2 seconds. Try this format for the summer launch.', selectedText: 'No machine needed: just ground coffee, cold water and 12 hours in the fridge.', author: '@rival_roasters', screenshotUrl: null, source: 'extension', createdAt: '2026-12-03T10:15:00Z' },
      { id: 'r-2', clientId: 'c-bloom', title: 'Carousel: before and after morning routine', url: 'https://www.instagram.com/p/sample-routine/', type: 'Creative', tags: ['carousel', 'ugc'], why: 'Clean layout. Client asked for something similar for Q1.', selectedText: '', author: '', screenshotUrl: null, source: 'extension', createdAt: '2026-12-02T14:40:00Z' },
      { id: 'r-3', clientId: 'c-peak', title: 'Gen Z and gym culture: what is changing', url: 'https://www.linkedin.com/pulse/sample-gen-z-gyms/', type: 'Industry research', tags: ['gen-z', 'insights'], why: 'Useful numbers for the January pitch deck.', selectedText: 'Over half of members under 25 say community matters more than equipment.', author: '', screenshotUrl: null, source: 'extension', createdAt: '2026-12-01T08:20:00Z' },
      { id: 'r-4', clientId: 'c-bloom', title: 'Holiday gift guide campaign', url: 'https://www.tiktok.com/@sample/video/holiday-guide', type: 'Campaign', tags: ['holiday'], why: '', selectedText: '', author: '', screenshotUrl: null, source: 'manual', createdAt: '2026-11-28T16:05:00Z' },
      { id: 'r-5', clientId: 'c-peak', title: 'How we grew to 100k followers', url: 'https://www.youtube.com/watch?v=sample100k', type: 'Video', tags: ['growth'], why: 'Share with the team before the strategy review.', selectedText: '', author: '', screenshotUrl: null, source: 'manual', createdAt: '2026-11-25T11:30:00Z' },
      { id: 'r-6', clientId: 'c-harbor', title: 'Latte art challenge trend', url: 'https://www.tiktok.com/@sample/video/latte-art', type: 'Competitor post', tags: ['trend', 'ugc'], why: 'Competitor joined this trend within 48 hours.', selectedText: '', author: '', screenshotUrl: null, source: 'extension', createdAt: '2026-11-22T09:45:00Z' },
      { id: 'r-7', clientId: 'c-bloom', title: 'Why ingredient lists are the new hero shot', url: 'https://www.linkedin.com/pulse/sample-ingredient-lists/', type: 'Article', tags: ['packaging', 'insights'], why: 'Supports our idea of leading with ingredients in the next shoot.', selectedText: 'Shoppers now zoom in on the back of the pack before the front.', author: 'Industry newsletter', screenshotUrl: null, source: 'extension', createdAt: '2026-11-18T13:10:00Z' },
      { id: 'r-8', clientId: 'c-harbor', title: 'Seasonal menu launch teaser', url: 'https://www.instagram.com/p/sample-menu-teaser/', type: 'Campaign', tags: ['launch', 'reels'], why: 'Countdown stickers drove a lot of comments. Worth testing.', selectedText: '', author: '', screenshotUrl: null, source: 'extension', createdAt: '2026-11-14T17:25:00Z' },
    ],
  }
}
