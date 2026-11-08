import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cx } from '../cx'
import styles from './Field.module.css'

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Visible label. Without one, pass `aria-label`. */
  label?: ReactNode
  helperText?: ReactNode
  error?: boolean
  size?: 'small' | 'medium' | 'large'
  fullWidth?: boolean
}

export function TextField({
  label,
  helperText,
  error,
  size = 'medium',
  fullWidth = true,
  id,
  className,
  ...rest
}: TextFieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const helperId = helperText ? `${inputId}-helper` : undefined

  return (
    <div className={cx(styles.field, fullWidth && styles.fullWidth, className)}>
      {label && (
        <label className={styles.label} htmlFor={inputId}>
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error || undefined}
        aria-describedby={helperId}
        className={cx(styles.control, styles[size], error && styles.error)}
        {...rest}
      />
      {helperText && (
        <span id={helperId} className={cx(styles.helper, error && styles.helperError)}>
          {helperText}
        </span>
      )}
    </div>
  )
}
