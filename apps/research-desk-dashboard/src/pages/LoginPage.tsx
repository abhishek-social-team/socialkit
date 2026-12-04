import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { Button, Field } from '@socialkit/ui'
import { useAuth } from '../auth/AuthContext.ts'
import { BrandLogo } from '../components/BrandLogo.tsx'
import { supabase } from '../lib/supabase.ts'

function friendlyAuthError(message: string): string {
  if (/invalid login credentials/i.test(message)) return 'Wrong email or password.'
  if (/already registered|already exists/i.test(message)) return 'An account with this email already exists. Sign in instead.'
  if (/email not confirmed/i.test(message)) return 'Please confirm your email first (check your inbox), then sign in.'
  if (/rate limit|too many/i.test(message)) return 'Too many attempts. Please wait a minute and try again.'
  if (/fetch|network/i.test(message)) return "Can't reach the server. Check your internet connection."
  return message
}

// Sign in, or create an account (accounts are only created here, not in the extension).
export function LoginPage() {
  const { status } = useAuth()
  const location = useLocation()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (status === 'signed-in') {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from && from !== '/login' ? from : '/'} replace />
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email address.'
    if (mode === 'signup' && password.length < 8) next.password = 'Use at least 8 characters.'
    if (mode === 'signin' && !password) next.password = 'Enter your password.'
    setErrors(next)
    setFormError(null)
    setNotice(null)
    if (Object.keys(next).length > 0) return

    setBusy(true)
    if (mode === 'signin') {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) setFormError(friendlyAuthError(error.message))
    } else {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password })
      if (error) setFormError(friendlyAuthError(error.message))
      else if (!data.session) setNotice('Account created. Check your email for a confirmation link, then sign in here.')
    }
    setBusy(false)
    // On success, AuthProvider notices the new session and this page redirects.
  }

  const switchMode = (next: 'signin' | 'signup') => {
    setMode(next)
    setErrors({})
    setFormError(null)
    setNotice(null)
  }

  return (
    <div className="auth">
      <div className="auth__brand">
        <BrandLogo />
      </div>
      <form className="auth__card" onSubmit={onSubmit} noValidate>
        <div className="tabs" role="group" aria-label="Sign in or create account">
          <button type="button" aria-pressed={mode === 'signin'} onClick={() => switchMode('signin')}>
            Sign in
          </button>
          <button type="button" aria-pressed={mode === 'signup'} onClick={() => switchMode('signup')}>
            Create account
          </button>
        </div>
        <Field label="Email" htmlFor="auth-email" error={errors.email}>
          <input id="auth-email" type="email" autoComplete="email" className="sk-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@agency.com" aria-invalid={errors.email ? true : undefined} />
        </Field>
        <Field label="Password" htmlFor="auth-password" error={errors.password} hint={mode === 'signup' ? 'At least 8 characters.' : undefined}>
          <input
            id="auth-password"
            type="password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            className="sk-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={errors.password ? true : undefined}
          />
        </Field>
        {formError ? (
          <p className="form-error" role="alert">
            {formError}
          </p>
        ) : null}
        {notice ? (
          <p className="form-notice" role="status">
            {notice}
          </p>
        ) : null}
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </Button>
      </form>
      <p className="auth__note">Your research is private to your account. Use the same email and password in the Chrome extension. <Link to="/privacy">Privacy policy</Link></p>
    </div>
  )
}
