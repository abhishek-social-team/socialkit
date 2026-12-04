import type { ReactNode } from 'react'

type FieldProps = {
  label: string
  htmlFor: string
  hint?: string
  error?: string
  children: ReactNode
}

// A label + form control + optional hint or error message.
// Give the control: id={htmlFor} className="sk-input"
export function Field({ label, htmlFor, hint, error, children }: FieldProps) {
  return (
    <div className="sk-field">
      <label className="sk-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? (
        <p className="sk-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="sk-hint">{hint}</p>
      ) : null}
    </div>
  )
}
