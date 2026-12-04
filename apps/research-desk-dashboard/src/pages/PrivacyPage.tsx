import { Link } from 'react-router'
import { BrandLogo } from '../components/BrandLogo.tsx'

// Public privacy policy (no sign-in needed). The Chrome Web Store links here.
// Keep it accurate: update it whenever what we store or who we share it with changes.
const LAST_UPDATED = '4 December 2026'
// Set before publishing (Chrome Web Store requires a way to contact the publisher).
const CONTACT_EMAIL = ''

export function PrivacyPage() {
  const contact = CONTACT_EMAIL ? (
    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
  ) : (
    <span>the contact address shown on our Chrome Web Store listing</span>
  )

  return (
    <div className="legal">
      <header className="legal__header">
        <Link to="/" className="auth__brand" aria-label="Social Research Desk home">
          <BrandLogo />
        </Link>
      </header>
      <main className="legal__body">
        <h1>Privacy policy</h1>
        <p className="muted">Social Research Desk (Chrome extension and web dashboard). Last updated {LAST_UPDATED}.</p>

        <h2>Who we are</h2>
        <p>
          Social Research Desk is provided by Ethinos Digital Marketing ("Ethinos", "we"). It helps social media professionals save research they
          find while browsing, attach it to a client, add a note and find it again later. Questions about this policy: {contact}.
        </p>

        <h2>What we store, and why</h2>
        <ul>
          <li>
            <strong>Your account:</strong> your email address and password (stored only as a secure hash by our sign-in provider), so you can sign in
            to the extension and the dashboard.
          </li>
          <li>
            <strong>Clients you create:</strong> name, and optionally industry, website and description, so you can group your research by client.
          </li>
          <li>
            <strong>References you choose to save:</strong> title, web address, type, tags, your note ("Why are you saving this?"), text you
            highlighted or pasted, author, and for social posts the platform, the account that posted it and the post format.
          </li>
          <li>
            <strong>Screenshots you choose to attach:</strong> a picture of the visible part of the page, taken only when you tick "Attach a
            screenshot".
          </li>
        </ul>
        <p>We only store what you choose to save. Nothing is saved until you click Save.</p>

        <h2>What the extension reads, and when</h2>
        <ul>
          <li>
            Only when you click the extension's icon or its right-click menu, it reads the current tab's title and web address, text you
            highlighted, and the page's public description, author and keywords, to fill in the form for you to review. On social media sites it
            uses only the link and the tab title; it never reads social media pages or uses your social media accounts.
          </li>
          <li>
            When the popup opens, it checks your clipboard once for a social media post link you just copied. Only such a link is used; anything
            else on your clipboard is ignored and never stored or sent anywhere.
          </li>
          <li>
            On your device, the extension keeps your sign-in session, the last client you saved to and the last post link you saved, in Chrome's
            storage for this extension.
          </li>
        </ul>
        <p>
          We do not collect your browsing history, cookies, passwords for other sites or social media account data. There are no ads, analytics or
          tracking, and we never sell your data.
        </p>

        <h2>Who we share it with</h2>
        <ul>
          <li>
            <strong>Supabase</strong> hosts our database, sign-in and screenshot storage (data stored in Mumbai, India).
          </li>
          <li>
            <strong>Cloudflare</strong> hosts the dashboard website.
          </li>
          <li>
            <strong>X, YouTube and TikTok:</strong> when you paste a link to a post on one of these platforms, the extension asks the platform's
            public preview service for the post's title, author and thumbnail. Only the post's link is sent, without your cookies or account.
          </li>
        </ul>
        <p>We share nothing else with anyone, except where the law requires it.</p>

        <h2>How it is protected</h2>
        <p>
          All data travels over encrypted connections (HTTPS). Database rules make sure each account can only see, change or delete its own clients,
          references and screenshots. Screenshots are kept in private storage and shown only to you through temporary links.
        </p>

        <h2>Keeping and deleting your data</h2>
        <p>
          Your data is kept until you delete it. You can delete any reference or client (which also deletes its references and screenshots), or
          everything at once in Settings &gt; Delete all my data. You can export your references as CSV or JSON at any time. To delete your
          account itself, contact us at {contact}.
        </p>

        <h2>Chrome Web Store User Data Policy</h2>
        <p>
          The use of information received from the extension adheres to the Chrome Web Store User Data Policy, including the Limited Use
          requirements. Data is used only to provide the extension's single purpose: saving and organising research for your clients.
        </p>

        <h2>Changes</h2>
        <p>If this policy changes, we will update this page and the "Last updated" date above.</p>
      </main>
    </div>
  )
}
