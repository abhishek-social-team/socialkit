import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Button, Field } from '@socialkit/ui'
import { BrandLogo } from '../components/BrandLogo.tsx'

// Preview only: the form checks its fields but does not create real accounts yet.
// Supabase Auth is connected in Phase 4.
export function LoginPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email address.'
    if (mode === 'signup' && password.length < 8) next.password = 'Use at least 8 characters.'
    if (mode === 'signin' && !password) next.password = 'Enter your password.'
    setErrors(next)
    if (Object.keys(next).length === 0) navigate('/')
  }

  return (
    <div className="auth">
      <div className="auth__brand">
        <BrandLogo />
      </div>
      <form className="auth__card" onSubmit={onSubmit} noValidate>
        <div className="tabs" role="group" aria-label="Sign in or create account">
          <button type="button" aria-pressed={mode === 'signin'} onClick={() => setMode('signin')}>
            Sign in
          </button>
          <button type="button" aria-pressed={mode === 'signup'} onClick={() => setMode('signup')}>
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
        <Button type="submit" variant="primary">
          {mode === 'signin' ? 'Sign in' : 'Create account'}
        </Button>
      </form>
      <p className="auth__note">Preview: sign-in is not connected yet. Any email and password will open the dashboard.</p>
    </div>
  )
}
