// Automated checks for the shared helpers used by both apps.
// Run from the socialkit folder:  npm test
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
  REFERENCE_TYPES,
  STARTING_CLIENT_NAMES,
  clientFromRow,
  domainFromUrl,
  friendlyDbError,
  isReferenceType,
  normalizeTag,
  normalizeUrl,
  parseSocialTitle,
  parseSocialUrl,
  parseTags,
  referenceFromRow,
  referenceToRow,
  referencesToCsv,
  referencesToJson,
  safeUrl,
  suggestTags,
  suggestType,
} from '../src/index.ts'
import type { Client, PageDetails, Reference, ReferenceRow } from '../src/index.ts'

describe('links', () => {
  test('safeUrl only allows web links', () => {
    assert.equal(safeUrl('https://example.com/a'), 'https://example.com/a')
    assert.equal(safeUrl('http://example.com'), 'http://example.com/')
    assert.equal(safeUrl('javascript:alert(1)'), null)
    assert.equal(safeUrl('data:text/html,<b>x</b>'), null)
    assert.equal(safeUrl('not a link'), null)
  })
  test('normalizeUrl adds https:// when missing', () => {
    assert.equal(normalizeUrl('example.com/post'), 'https://example.com/post')
    assert.equal(normalizeUrl('  https://example.com  '), 'https://example.com')
    assert.equal(normalizeUrl(''), '')
  })
  test('domainFromUrl drops www.', () => {
    assert.equal(domainFromUrl('https://www.nasscom.in/news'), 'nasscom.in')
    assert.equal(domainFromUrl('nonsense'), '')
  })
})

describe('tags', () => {
  test('normalizeTag makes lowercase hyphenated tags', () => {
    assert.equal(normalizeTag('#Cloud Computing'), 'cloud-computing')
    assert.equal(normalizeTag('  AI  '), 'ai')
    assert.equal(normalizeTag('Café'), 'café')
  })
  test('parseTags splits, cleans and removes duplicates', () => {
    assert.deepEqual(parseTags('reels, #Reels, how to,, AI'), ['reels', 'how-to', 'ai'])
  })
  test('suggestTags prefers your existing tags and hashtags', () => {
    const page: PageDetails = {
      title: 'How cloud computing is changing banks',
      url: 'https://www.example.com/cloud-banks',
      selectedText: 'Banks move to the cloud #fintech',
      description: '',
      author: '',
      siteName: 'Example',
      ogType: 'article',
      keywords: ['Cloud computing', 'Banking'],
    }
    const tags = suggestTags(page, ['cloud-computing', 'reels'])
    assert.ok(tags.includes('fintech'), `expected #fintech in ${tags}`)
    assert.ok(tags.includes('cloud-computing'))
    assert.ok(!tags.includes('reels'), 'unrelated existing tag should not be suggested')
    assert.ok(!tags.includes('example'), 'site name should not be suggested')
    assert.ok(tags.length <= 8)
  })
  test('suggestType spots articles and videos', () => {
    const base: PageDetails = { title: '', url: 'https://example.com', selectedText: '', description: '', author: '', siteName: '', ogType: '', keywords: [] }
    assert.equal(suggestType({ ...base, ogType: 'article' }), 'Article / blog')
    assert.equal(suggestType({ ...base, url: 'https://vimeo.com/123' }), 'Video')
    assert.equal(suggestType(base), null)
  })
})

describe('social links', () => {
  const cases: Array<[string, string]> = [
    // [link, "platform|post or page|account|format|preview"]
    ['https://x.com/home', 'X|page|||'],
    ['https://x.com/nasscom', 'X|page|@nasscom||'],
    ['https://x.com/nasscom/status/1790000000000000000', 'X|post|@nasscom||x'],
    ['https://twitter.com/i/web/status/20', 'X|post|||x'],
    ['https://www.linkedin.com/feed/', 'LinkedIn|page|||'],
    ['https://www.linkedin.com/posts/nasscom_ai-skills-activity-7123-abcd?utm_source=share', 'LinkedIn|post|nasscom||'],
    ['https://www.linkedin.com/posts/activity-7272654215585931264-pHyN', 'LinkedIn|post|||'],
    ['https://www.linkedin.com/feed/update/urn:li:activity:7123/', 'LinkedIn|post|||'],
    ['https://www.linkedin.com/pulse/future-it-services-someone/', 'LinkedIn|post||Article|'],
    ['https://www.linkedin.com/company/mastek/', 'LinkedIn|page|mastek||'],
    ['https://lnkd.in/gXyz123', 'LinkedIn|post|||'],
    ['https://www.instagram.com/', 'Instagram|page|||'],
    ['https://www.instagram.com/reel/C1abc/?igsh=xyz', 'Instagram|post||Reel / Short|'],
    ['https://www.instagram.com/amazonads/p/C1abc/', 'Instagram|post|@amazonads||'],
    ['https://www.facebook.com/AmazonAds/videos/123/', 'Facebook|post|AmazonAds|Video|'],
    ['https://www.facebook.com/', 'Facebook|page|||'],
    ['https://www.tiktok.com/@brand/video/123', 'TikTok|post|@brand|Video|tiktok'],
    ['https://www.youtube.com/shorts/abc', 'YouTube|post||Reel / Short|youtube'],
    ['https://youtu.be/abc', 'YouTube|post||Video|youtube'],
    ['https://www.youtube.com/', 'YouTube|page|||'],
    ['https://www.threads.net/@mastek/post/abc', 'Threads|post|@mastek||'],
    ['https://www.example.com/blog/post', 'null'],
    ['javascript:alert(1)', 'null'],
  ]
  for (const [input, want] of cases) {
    test(input, () => {
      const r = parseSocialUrl(input)
      const got = r ? [r.platform, r.isPost ? 'post' : 'page', r.account, r.format ?? '', r.previewSource ?? ''].join('|') : 'null'
      assert.equal(got, want)
    })
  }
  test('tab titles give the account and post text', () => {
    assert.deepEqual(parseSocialTitle('(3) Satya Nadella on LinkedIn: AI is changing work | 120 comments'), { account: 'Satya Nadella', text: 'AI is changing work' })
    assert.deepEqual(parseSocialTitle('Amazon Ads on Instagram: "Big news"'), { account: 'Amazon Ads', text: 'Big news' })
    assert.deepEqual(parseSocialTitle('Feed | LinkedIn'), { account: '', text: '' })
  })
})

const reference: Reference = {
  id: 'r1',
  clientId: 'c1',
  title: '=HYPERLINK("http://evil")',
  url: 'https://example.com/a',
  type: 'Competitor post',
  tags: ['ai', 'how-to'],
  why: 'Line one\nline "two"',
  selectedText: '',
  author: '',
  platform: 'LinkedIn',
  account: 'nasscom',
  postFormat: 'Carousel',
  screenshotPath: null,
  source: 'extension',
  createdAt: '2026-12-04T09:00:00Z',
}
const clients: Client[] = [
  { id: 'c1', name: 'Nasscom', industry: '', website: '', description: '', createdAt: '2026-12-04T09:00:00Z' },
  { id: 'c2', name: 'Mastek', industry: '', website: '', description: '', createdAt: '2026-12-04T09:00:00Z' },
]

describe('export', () => {
  test('CSV blocks spreadsheet formulas and quotes properly', () => {
    const csv = referencesToCsv([reference], clients)
    assert.ok(csv.startsWith('﻿title,url,'), 'starts with the Excel mark and the header')
    assert.ok(csv.includes(`"'=HYPERLINK(""http://evil"")"`), 'formula is neutralised')
    assert.ok(csv.includes('"Line one\nline ""two"""'), 'line breaks and quotes are kept safely')
    assert.ok(csv.includes(',Nasscom,'), 'client name is included')
  })
  test('JSON backup of everything keeps clients without references', () => {
    const json = JSON.parse(referencesToJson([reference], clients, { allClients: true }))
    assert.equal(json.clients.length, 2)
    assert.equal(json.references.length, 1)
  })
  test('JSON export for one client only lists that client', () => {
    const json = JSON.parse(referencesToJson([reference], clients))
    assert.deepEqual(json.clients.map((c: Client) => c.name), ['Nasscom'])
  })
})

describe('database rows', () => {
  test('a reference survives a round trip to the database format', () => {
    const { id: _id, createdAt: _createdAt, ...input } = reference
    const row = { ...referenceToRow(input), id: 'r1', user_id: 'u1', created_at: reference.createdAt } as ReferenceRow
    assert.deepEqual(referenceFromRow(row), reference)
  })
  test('unknown values from the database fall back safely', () => {
    const row = { ...referenceToRow({ ...reference }), id: 'r2', user_id: 'u1', created_at: '', type: 'Old type', platform: 'MySpace', post_format: '?', source: '?' } as ReferenceRow
    const r = referenceFromRow(row)
    assert.equal(r.type, 'Other')
    assert.equal(r.platform, '')
    assert.equal(r.postFormat, '')
    assert.equal(r.source, 'manual')
  })
  test('client rows map to clients', () => {
    assert.equal(clientFromRow({ id: 'c', user_id: 'u', name: 'GDAI', industry: '', website: '', description: '', created_at: 'x' }).name, 'GDAI')
  })
  test('database errors become plain sentences', () => {
    assert.equal(friendlyDbError({ code: '23505' }), 'You already have a client with that name.')
    assert.match(friendlyDbError({ message: 'TypeError: Failed to fetch' }), /internet/)
    assert.match(friendlyDbError({ code: 'PGRST303', message: 'JWT expired' }), /sign in again/)
  })
})

describe('constants', () => {
  test('20 reference types, all recognised', () => {
    assert.equal(REFERENCE_TYPES.length, 20)
    assert.ok(REFERENCE_TYPES.every(isReferenceType))
    assert.ok(!isReferenceType('Made up'))
  })
  test('starting clients match the database setup', async () => {
    const { readFile } = await import('node:fs/promises')
    const sql = await readFile(new URL('../../../supabase/migrations/20261204000000_initial_schema.sql', import.meta.url), 'utf8')
    for (const name of STARTING_CLIENT_NAMES) assert.ok(sql.includes(`(new.id, '${name}')`), `${name} missing from the SQL starting clients`)
    assert.equal(STARTING_CLIENT_NAMES.length, 10)
  })
})
