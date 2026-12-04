import { COPY_LINK_HELP, POST_FORMATS } from '@socialkit/shared'
import type { PostFormat, SocialLink } from '@socialkit/shared'
import { Field } from '@socialkit/ui'

export type PreviewState = { status: 'idle' } | { status: 'loading' } | { status: 'none' } | { status: 'done'; thumbnailUrl: string | null }

type PostFieldsProps = {
  postUrl: string
  onPostUrlChange: (value: string) => void
  postUrlError?: string
  link: SocialLink | null
  notPost: SocialLink | null
  helpPlatform: SocialLink['platform'] | null
  preview: PreviewState
  account: string
  onAccountChange: (value: string) => void
  format: PostFormat | ''
  onFormatChange: (value: PostFormat | '') => void
  postText: string
  onPostTextChange: (value: string) => void
  postTitle: string
  onPostTitleChange: (value: string) => void
  autoTitle: string
}

const NO_PREVIEW_PLATFORMS = new Set(['LinkedIn', 'Instagram', 'Facebook', 'Threads'])

function previewMessage(link: SocialLink, preview: PreviewState): string {
  if (preview.status === 'loading') return `Loading details from ${link.platform}…`
  if (preview.status === 'done') return `Details from ${link.platform}'s public preview`
  if (NO_PREVIEW_PLATFORMS.has(link.platform)) return `${link.platform} doesn't offer public post previews. Check the account and pick the format below.`
  return "Couldn't load a preview right now. The details from the link are filled in below."
}

export function PostFields(props: PostFieldsProps) {
  const { link, preview } = props
  const looksLikeLink = /^\s*(https?:\/\/|www\.)\S+\.\S+/i.test(props.postUrl)

  return (
    <>
      <Field
        label="Post link"
        htmlFor="post-url"
        error={props.postUrlError}
        hint={props.postUrl ? undefined : props.helpPlatform ? `${COPY_LINK_HELP[props.helpPlatform]} Then press Ctrl+V here.` : "Copy a single post's link on LinkedIn, X, Instagram, YouTube…, then press Ctrl+V here."}
      >
        <input
          id="post-url"
          className="sk-input sk-input--compact"
          inputMode="url"
          value={props.postUrl}
          onChange={(e) => props.onPostUrlChange(e.target.value)}
          placeholder="Paste a post link"
          aria-invalid={props.postUrlError ? true : undefined}
          autoFocus
        />
      </Field>

      {link ? (
        <div className="post-card" aria-live="polite">
          {preview.status === 'done' && preview.thumbnailUrl ? <img className="post-card__thumb" src={preview.thumbnailUrl} alt="" /> : null}
          <div className="post-card__body">
            <p className="post-card__head">
              <span className="sk-badge">{link.platform}</span>
              {props.account ? <span className="post-card__account">{props.account}</span> : null}
              {props.format ? <span className="post-card__format">{props.format}</span> : null}
            </p>
            {props.postTitle || props.postText ? <p className="post-card__text">{props.postTitle || props.postText}</p> : null}
            <p className="post-card__status">{previewMessage(link, preview)}</p>
          </div>
        </div>
      ) : props.notPost ? (
        <p className="popup__notice popup__notice--warn" role="alert">
          This is a {props.notPost.platform} {props.notPost.account ? `profile (${props.notPost.account})` : 'feed or home page'} link, not a single post. {COPY_LINK_HELP[props.notPost.platform]}
        </p>
      ) : looksLikeLink ? (
        <p className="popup__notice">
          This doesn't look like a social post link. You can still save it, or use <strong>This page</strong> for articles.
        </p>
      ) : null}

      {props.postUrl && !props.notPost ? (
        <>
          <Field label="Posted by (page or person)" htmlFor="post-account">
            <input id="post-account" className="sk-input sk-input--compact" value={props.account} onChange={(e) => props.onAccountChange(e.target.value)} placeholder="e.g. @nasscom or Nasscom" />
          </Field>
          <div className="sk-field">
            <span className="sk-label" id="post-format-label">
              Post format
            </span>
            <div className="popup__chips" role="group" aria-labelledby="post-format-label">
              {POST_FORMATS.map((f) => {
                const on = props.format === f
                return (
                  <button key={f} type="button" className={on ? 'popup__chip is-on' : 'popup__chip'} aria-pressed={on} onClick={() => props.onFormatChange(on ? '' : f)}>
                    {f}
                  </button>
                )
              })}
            </div>
          </div>
          <Field label="Title" htmlFor="post-title" hint={props.postTitle ? undefined : `Leave empty to use "${props.autoTitle}"`}>
            <input id="post-title" className="sk-input sk-input--compact" value={props.postTitle} onChange={(e) => props.onPostTitleChange(e.target.value)} placeholder={props.autoTitle} />
          </Field>
          <Field label="Post text (optional)" htmlFor="post-text" hint={props.postText ? undefined : 'Paste the caption or key lines if you want them saved.'}>
            <textarea id="post-text" className="sk-input sk-input--compact popup__quote" rows={2} value={props.postText} onChange={(e) => props.onPostTextChange(e.target.value)} />
          </Field>
        </>
      ) : null}
    </>
  )
}
