import type { ButtonHTMLAttributes } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'danger-solid' | 'ghost'
export type ButtonSize = 'md' | 'sm'

// Use on links that should look like buttons: <Link className={buttonClass('primary')}>
export function buttonClass(variant: ButtonVariant = 'secondary', size: ButtonSize = 'md'): string {
  return `sk-btn sk-btn--${variant}${size === 'sm' ? ' sk-btn--sm' : ''}`
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({ variant = 'secondary', size = 'md', className, ...rest }: ButtonProps) {
  const classes = [buttonClass(variant, size), className].filter(Boolean).join(' ')
  return <button type="button" {...rest} className={classes} />
}
