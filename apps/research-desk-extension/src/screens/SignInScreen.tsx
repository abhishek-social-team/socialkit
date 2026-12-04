import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Field } from '@socialkit/ui'
import { DASHBOARD_URL } from '../config.ts'

// Sign in only: accounts are created on the dashboard (decision 3 in docs/wireframes.md).
export function SignInScreen({ onSignedIn }: { onSignedIn: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email address.'
    if (!password) next.password = 'Enter your password.'
    setErrors(next)
    if (Object.keys(next).length === 0) onSignedIn()
  }

  return (
    <form className="popup__body popup__body--roomy" onSubmit={onSubmit} noValidate>
      <div>
        <h1 className="popup__title">Sign in to start saving</h1>
        <p className="popup__text">Use the same account as your dashboard. You only need to do this once.</p>
      </div>
      <Field label="Email" htmlFor="signin-email" error={errors.email}>
        <input id="signin-email" type="email" autoComplete="email" className="sk-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@agency.com" aria-invalid={errors.email ? true : undefined} autoFocus />
      </Field>
      <Field label="Password" htmlFor="signin-password" error={errors.password}>
        <input id="signin-password" type="password" autoComplete="current-password" className="sk-input" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={errors.password ? true : undefined} />
      </Field>
      <Button type="submit" variant="primary">
        Sign in
      </Button>
      <p className="popup__text popup__center">
        No account yet?{' '}
        <a href={`${DASHBOARD_URL}/login`} target="_blank" rel="noopener noreferrer">
          Create one on the dashboard ↗
        </a>
      </p>
      <p className="popup__preview-note">Preview: sign-in is not connected yet. Any email and password works.</p>
    </form>
  )
}
