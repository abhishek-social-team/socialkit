// Privacy test (Row Level Security): creates two throwaway accounts and checks
// that neither can see, change or delete the other's data.
// Run from the socialkit folder:  npm run test:rls
// Covers the database tables and the private "screenshots" storage bucket.
// Needs "Confirm email" switched off in Supabase (Authentication > Sign In / Providers).
// Leaves two empty test accounts behind: delete them in Supabase > Authentication > Users.
import { readFileSync } from 'node:fs'

const env = Object.fromEntries(
  readFileSync(new URL('../../.env', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((line) => /^\s*VITE_SUPABASE_/.test(line))
    .map((line) => line.split('=').map((part) => part.trim())),
)
const U = env.VITE_SUPABASE_URL, K = env.VITE_SUPABASE_PUBLISHABLE_KEY
if (!U || !K) throw new Error('Missing VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY in .env')
const DOMAINS = ['socialkit-test.dev']
async function signup(tag) {
  for (const d of DOMAINS) {
    const email = `rls-test-${tag}-${Date.now()}@${d}`
    const r = await fetch(`${U}/auth/v1/signup`, { method: 'POST', headers: { apikey: K, 'content-type': 'application/json' }, body: JSON.stringify({ email, password: 'Rls-test-' + Math.random().toString(36).slice(2) + 'X9' }) })
    const j = await r.json()
    if (j.access_token) return { email, token: j.access_token, id: j.user.id }
    console.log(`  (signup with ${d} refused: ${j.msg ?? j.message})`)
  }
  throw new Error('could not create test user')
}
const api = (token) => async (method, path, body, prefer = 'return=representation') => {
  const r = await fetch(`${U}/rest/v1/${path}`, { method, headers: { apikey: K, authorization: `Bearer ${token}`, 'content-type': 'application/json', prefer }, body: body ? JSON.stringify(body) : undefined })
  const text = await r.text()
  let json; try { json = JSON.parse(text) } catch { json = text }
  return { status: r.status, json }
}
let pass = 0, fail = 0
const check = (name, ok, detail = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -> ' + JSON.stringify(detail).slice(0, 200)}`) }

const A = await signup('a'), B = await signup('b')
const a = api(A.token), b = api(B.token)
console.log('Test accounts:', A.email, B.email)

const ac = await a('GET', 'clients?select=*&order=name')
check('A starts with the 10 starting clients', ac.status === 200 && ac.json.length === 10, ac)
const bc = await b('GET', 'clients?select=*')
check('B starts with its own 10 clients', bc.status === 200 && bc.json.length === 10, bc)
check("A's and B's clients are different rows", !ac.json.some((x) => bc.json.some((y) => y.id === x.id)))
check('every client A sees belongs to A', ac.json.every((c) => c.user_id === A.id))

const aClient = ac.json.find((c) => c.name === 'Nasscom')
const ins = await a('POST', 'research_references', { client_id: aClient.id, title: 'RLS test reference', url: 'https://example.com/post', type: 'Article / blog', tags: ['rls-test'], source: 'manual' })
check('A can save a reference to its own client', ins.status === 201 && ins.json[0]?.user_id === A.id, ins)
const ref = ins.json[0]

const bAll = await b('GET', 'research_references?select=*')
check("B sees none of A's references", bAll.status === 200 && bAll.json.length === 0, bAll)
const bOne = await b('GET', `research_references?id=eq.${ref.id}&select=*`)
check("B cannot read A's reference by its id", bOne.status === 200 && bOne.json.length === 0, bOne)
const bUpd = await b('PATCH', `research_references?id=eq.${ref.id}`, { title: 'hacked' })
check("B cannot change A's reference", bUpd.status === 200 && bUpd.json.length === 0, bUpd)
const bDel = await b('DELETE', `research_references?id=eq.${ref.id}`)
check("B cannot delete A's reference", bDel.status === 200 && bDel.json.length === 0, bDel)
const bDelClient = await b('DELETE', `clients?id=eq.${aClient.id}`)
check("B cannot delete A's client", bDelClient.status === 200 && bDelClient.json.length === 0, bDelClient)
const bUpdClient = await b('PATCH', `clients?id=eq.${aClient.id}`, { name: 'hacked' })
check("B cannot rename A's client", bUpdClient.status === 200 && bUpdClient.json.length === 0, bUpdClient)
const bSteal = await b('POST', 'research_references', { client_id: aClient.id, title: 'x', url: 'https://example.com', type: 'Other' })
check("B cannot attach a reference to A's client", bSteal.status >= 400, bSteal)
const bFake = await b('POST', 'research_references', { user_id: A.id, client_id: bc.json[0].id, title: 'x', url: 'https://example.com', type: 'Other' })
check('B cannot create a row in A\'s name', bFake.status >= 400, bFake)
const bFakeClient = await b('POST', 'clients', { user_id: A.id, name: 'Planted client' })
check("B cannot add a client to A's account", bFakeClient.status >= 400, bFakeClient)
const bMove = await b('PATCH', `clients?id=eq.${bc.json[0].id}`, { user_id: A.id })
check("B cannot hand its client over to A", bMove.status >= 400 || (Array.isArray(bMove.json) && bMove.json.length === 0), bMove)

const still = await a('GET', `research_references?id=eq.${ref.id}&select=title`)
check("A's reference is untouched", still.json[0]?.title === 'RLS test reference', still)
const dup = await a('POST', 'clients', { name: 'nasscom' })
check('A cannot add a duplicate client name', dup.status === 409, dup)
const badUrl = await a('POST', 'research_references', { client_id: aClient.id, title: 'x', url: 'javascript:alert(1)', type: 'Other' })
check('database refuses non-web links', badUrl.status >= 400, badUrl)

const delClient = await a('DELETE', `clients?id=eq.${aClient.id}`)
check('A can delete its own client', delClient.status === 200 && delClient.json.length === 1, delClient)
const gone = await a('GET', `research_references?id=eq.${ref.id}&select=id`)
check("deleting the client also deleted its reference", gone.json.length === 0, gone)

const anonR = await fetch(`${U}/rest/v1/research_references?select=*`, { headers: { apikey: K } })
check('signed-out visitors are refused', anonR.status === 401 || anonR.status === 403, anonR.status)

// --- Screenshots (private storage bucket) ---
const storage = (token) => async (method, path, body, type) => {
  const headers = { apikey: K, authorization: `Bearer ${token}` }
  if (type) headers['content-type'] = type
  const r = await fetch(`${U}/storage/v1/${path}`, { method, headers, body })
  const text = await r.text()
  let json; try { json = JSON.parse(text) } catch { json = text }
  return { status: r.status, json }
}
const sa = storage(A.token), sb = storage(B.token)
const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 74, 70, 73, 70, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0xff, 0xd9])
const aFile = `${A.id}/${crypto.randomUUID()}.jpg`
const up = await sa('POST', `object/screenshots/${aFile}`, jpeg, 'image/jpeg')
check('A can upload a screenshot to its own folder', up.status === 200, up)
const aRead = await sa('GET', `object/authenticated/screenshots/${aFile}`)
check('A can view its own screenshot', aRead.status === 200, aRead.status)
const bRead = await sb('GET', `object/authenticated/screenshots/${aFile}`)
check("B cannot view A's screenshot", bRead.status >= 400, bRead.status)
const bSign = await sb('POST', `object/sign/screenshots/${aFile}`, JSON.stringify({ expiresIn: 60 }), 'application/json')
check("B cannot make a link to A's screenshot", bSign.status >= 400, bSign)
const bList = await sb('POST', 'object/list/screenshots', JSON.stringify({ prefix: A.id, limit: 100 }), 'application/json')
check("B cannot list A's screenshots", bList.status === 200 && Array.isArray(bList.json) && bList.json.length === 0, bList)
const bOverwrite = await sb('PUT', `object/screenshots/${aFile}`, jpeg, 'image/jpeg')
check("B cannot overwrite A's screenshot", bOverwrite.status >= 400, bOverwrite)
const bPlant = await sb('POST', `object/screenshots/${A.id}/${crypto.randomUUID()}.jpg`, jpeg, 'image/jpeg')
check("B cannot put a file in A's folder", bPlant.status >= 400, bPlant)
const bRemove = await sb('DELETE', 'object/screenshots', JSON.stringify({ prefixes: [aFile] }), 'application/json')
const stillThere = await sa('GET', `object/authenticated/screenshots/${aFile}`)
check("B cannot delete A's screenshot", stillThere.status === 200, { bRemove, still: stillThere.status })
const anonRead = await fetch(`${U}/storage/v1/object/public/screenshots/${aFile}`, { headers: { apikey: K } })
check('signed-out visitors cannot view screenshots', anonRead.status >= 400, anonRead.status)
const wrongType = await sa('POST', `object/screenshots/${A.id}/${crypto.randomUUID()}.jpg`, 'not an image', 'text/plain')
check('only images are accepted', wrongType.status >= 400, wrongType)
const bigFile = await sa('POST', `object/screenshots/${A.id}/${crypto.randomUUID()}.jpg`, new Uint8Array(5 * 1024 * 1024 + 10), 'image/jpeg')
check('files over 5 MB are refused', bigFile.status >= 400, bigFile.status)
const aClient2 = (await a('GET', 'clients?select=id&limit=1')).json[0]
const otherPath = await a('POST', 'research_references', { client_id: aClient2.id, title: 'x', url: 'https://example.com', type: 'Other', screenshot_path: `${B.id}/${crypto.randomUUID()}.jpg` })
check("A cannot point a reference at B's folder", otherPath.status >= 400, otherPath)
const aRemove = await sa('DELETE', 'object/screenshots', JSON.stringify({ prefixes: [aFile] }), 'application/json')
// (Checked via the folder listing: a direct download can be served from the CDN cache for a few seconds.)
const aList = await sa('POST', 'object/list/screenshots', JSON.stringify({ prefix: A.id, limit: 100 }), 'application/json')
check('A can delete its own screenshot', aRemove.status === 200 && Array.isArray(aList.json) && aList.json.length === 0, { aRemove, aList })

// Tidy up: remove the test accounts' data (accounts themselves need the Supabase dashboard).
for (const t of [a, b]) { await t('DELETE', 'clients?name=neq.__none__') }
const leftA = await a('GET', 'clients?select=id'), leftB = await b('GET', 'clients?select=id')
console.log(`\n${pass} passed, ${fail} failed. Test data removed: ${leftA.json.length === 0 && leftB.json.length === 0}`)
