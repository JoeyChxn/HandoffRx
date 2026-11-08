import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cx } from '../cx'
import { CircularProgress } from './CircularProgress'
import styles from './Button.module.css'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'contained' | 'outlined' | 'text'
  color?: 'primary' | 'neutral' | 'danger'
  size?: 'small' | 'medium' | 'large'
  fullWidth?: boolean
  startIcon?: ReactNode
  /** Disables the button and shows a spinner in place of `startIcon`. */
  loading?: boolean
}

export function Button({
  variant = 'outlined',
  color = 'neutral',
  size = 'small',
  fullWidth,
  startIcon,
  loading,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const icon = loading ? <CircularProgress size={12} /> : startIcon
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        styles.root,
        styles[variant],
        styles[color],
        styles[size],
        fullWidth && styles.fullWidth,
        className,
      )}
      {...rest}
    >
      {icon && <span className={styles.icon}>{icon}</span>}
      {children}
    </button>
  )
}
