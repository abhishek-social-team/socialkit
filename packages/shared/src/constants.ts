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

export function isReferenceType(value: string): value is ReferenceType {
  return (REFERENCE_TYPES as readonly string[]).includes(value)
}
