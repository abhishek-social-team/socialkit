# Social Research Desk: wireframes and navigation

Approved 2026-12-04 (Phase 2). The visual wireframes are a private design canvas owned by the product owner. This file records what they contain so the repo stays the source of truth.

## Navigation

**Dashboard.** A sidebar is visible on every screen:
- **+ New reference** opens the add/edit form.
- **All references** opens the library (home).
- **Clients** lists each client with its reference count. Click one to see only that client's library. "Manage" and "+ Add client" open the Clients screen.
- **Settings** (bottom) shows account, export and data info. The signed-in email is shown under it.

Library → click a row → the reference detail opens on the right, next to a compact list, so you keep your place. From detail: Open source, Edit, Delete.

**Extension.** Click the toolbar icon, or right-click selected text → "Save selection to Research Desk". Sign in once, then review and edit, then Save, then a "Saved" confirmation with a link to the dashboard.

## Screens

| # | Screen | Contents |
|---|--------|----------|
| 1 | Library (home) | Title and count, Export button, search, filters (Client, Type, Tag), sort (newest first). Each row shows title, domain, client, type, tags, the "Why" note and the date. |
| 2 | Reference detail | Type, client, title, source link, **"Why I saved this"** (highlighted), selected text, screenshot, tags, author, saved date, Edit and Delete. |
| 3 | Add / edit reference | Main column: title, URL, client, type, tags, "Why are you saving this?". Side column (optional): selected text, author, screenshot (PNG/JPG/WebP, max 5 MB). |
| 4 | Clients | List with industry, website, reference count, created date, Edit and Delete. Add client form: name, industry, website, optional description. |
| 5 | Settings | Account (email, change password, sign out). Export (all or one client, CSV or JSON). "Your data" explanation with a privacy policy link. |
| 6 | First visit (empty state) | Three steps: add your first client, install the extension, save your first reference. |
| 7 | Popup: sign in | Email and password. Link to create an account on the dashboard. |
| 8 | Popup: review and save | Domain, title, selected text, client, type, tags, "Why are you saving this?", optional screenshot checkbox, Save. Fits Chrome's 600px popup height. |
| 9 | Popup: saved | Confirmation, "View in dashboard", Close. |
| 10 | Dashboard sign in | Sign in / Create account tabs, forgot password. |

## Decisions

1. **One note field.** The "notes" from manual entry (feature D) and the "Why are you saving this?" observation (feature F) are the **same single field**. It is optional, and labelled "Why are you saving this?".
2. **Client is required.** Every reference belongs to exactly one client, including those saved from the extension. There is no "unassigned" state.
3. **Accounts are created on the dashboard only.** The extension popup only signs in and links to the dashboard for sign-up.
4. **Detail opens beside the list** (not a separate page), so the user keeps their place.
5. **The popup does not ask for an author.** Author is optional and can be added later in the dashboard. This keeps the popup within 600px.
6. **Expanded reference types (2026-12-04).** 20 types in 5 groups, shown with group headings in every type dropdown. The default for a new reference is "Competitor post". Use tags for finer detail (format, topic).

   | Group | Types |
   |-------|-------|
   | Social media | Competitor post, Client's own post, Influencer / creator post, Thought-leadership post, Paid ad, Trend or meme, Comments and conversations |
   | Creative | Creative / design reference, Video, Caption or copy idea, Campaign |
   | Research and insights | Article / blog, Industry report, Stat or data point, Case study, News, Event or webinar |
   | Platforms and tools | Platform update, Tool or resource |
   | Other | Other |
7. **The popup reads the current page and suggests tags (2026-12-04).** On click, the popup fills the title, link, highlighted text and author from the page. Tag suggestions come from the page's own keywords/topic tags and any #hashtags in the highlighted text. They are rule-based, with no AI and no network calls. They appear as chips the user taps to add or remove; nothing is added automatically. A type is pre-selected only when the page clearly says what it is (article → Article / blog, YouTube/Vimeo → Video). Everything stays editable before saving.
8. **Two ways to save in the popup (2026-12-04).** "This page" (articles and other web pages) reads the open tab and shows the full URL, editable. "Paste a post link" (social posts) works out the platform, account and sometimes the format from the link itself. YouTube and X (and TikTok when it answers) add the title, account and thumbnail from their official public preview services (oEmbed), sent without cookies. LinkedIn, Instagram, Facebook and Threads have no public preview, so the user checks the account and picks the format with one tap. Post formats: Video, Carousel, Static image, Poll, Text only, Document, Reel / Short, Thread, Live, Article.
9. **The extension never reads social platform pages.** On LinkedIn, X, Instagram and similar sites it only uses the link and the tab title, and never the user's logged-in session. Their terms forbid browser add-ons from scraping, and it protects the user's accounts. If the popup opens on a social post, it switches to post mode with the link filled in.
10. **New fields on every reference:** platform, account ("Posted by") and post format. They are empty for articles. They are shown in the library rows and detail, can be edited in the dashboard form (pasting a post link fills them), can be filtered by platform, and are included in the CSV export.
11. **Post links only, post tab first (2026-12-04).** "Paste a post link" is the first popup tab. Only a single post's link is accepted: feeds, home pages and profiles show a warning with how to copy a post link on that platform. Articles still open on "This page" automatically.
12. **Ethinos brand.** Black sidebar, popup header and buttons; Ethinos logo in the sidebar and on the sign-in page; deep blue for links and selections, orange for the "New reference" button and active tab marker, teal for accents.
13. **Popup opens on the right tab.** Social site: "Paste a post link", with the link filled in from the page (if it is a single post) or from the clipboard (if you just copied a post link). Article or other page: "This page", read automatically.
14. **Screenshots for social posts (2026-12-04).** LinkedIn and Instagram offer no public post previews, and reading their pages is not allowed, so post mode offers "Attach a screenshot of the post" (the visible tab, user-initiated) when the popup is opened on a social site. On a post's own page, the browser tab title fills Posted by and Post text.
