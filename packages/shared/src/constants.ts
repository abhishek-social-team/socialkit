export const PRODUCT_NAME = 'Social Research Desk'

// The reference types a user can pick when saving something (MVP feature E),
// grouped so the dropdown stays easy to scan. Use tags for finer detail.
export const REFERENCE_TYPE_GROUPS = [
  {
    label: 'Social media',
    types: [
      'Competitor post',
      "Client's own post",
      'Influencer / creator post',
      'Thought-leadership post',
      'Paid ad',
      'Trend or meme',
      'Comments and conversations',
    ],
  },
  {
    label: 'Creative',
    types: ['Creative / design reference', 'Video', 'Caption or copy idea', 'Campaign'],
  },
  {
    label: 'Research and insights',
    types: ['Article / blog', 'Industry report', 'Stat or data point', 'Case study', 'News', 'Event or webinar'],
  },
  {
    label: 'Platforms and tools',
    types: ['Platform update', 'Tool or resource'],
  },
  {
    label: 'Other',
    types: ['Other'],
  },
] as const

export type ReferenceType = (typeof REFERENCE_TYPE_GROUPS)[number]['types'][number]

export const REFERENCE_TYPES: readonly ReferenceType[] = REFERENCE_TYPE_GROUPS.flatMap((group) => group.types)

export const DEFAULT_REFERENCE_TYPE: ReferenceType = 'Competitor post'

// Social platforms recognised from a pasted post link.
export const PLATFORMS = ['LinkedIn', 'X', 'Instagram', 'Facebook', 'TikTok', 'YouTube', 'Threads'] as const
export type Platform = (typeof PLATFORMS)[number]

// The format of a social post, picked with one tap in the popup.
export const POST_FORMATS = [
  'Video',
  'Carousel',
  'Static image',
  'Poll',
  'Text only',
  'Document',
  'Reel / Short',
  'Thread',
  'Live',
  'Article',
] as const
export type PostFormat = (typeof POST_FORMATS)[number]

export function isPlatform(value: string): value is Platform {
  return (PLATFORMS as readonly string[]).includes(value)
}

export function isPostFormat(value: string): value is PostFormat {
  return (POST_FORMATS as readonly string[]).includes(value)
}

export function isReferenceType(value: string): value is ReferenceType {
  return (REFERENCE_TYPES as readonly string[]).includes(value)
}
