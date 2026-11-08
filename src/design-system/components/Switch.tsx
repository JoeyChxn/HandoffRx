import type { ButtonHTMLAttributes } from 'react'
import { cx } from '../cx'
import styles from './Switch.module.css'

export interface SwitchProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'role'> {
  checked: boolean
  onChange(checked: boolean): void
}

/**
 * On/off toggle, like MUI's Switch. Name it with `aria-label` or `aria-labelledby`
 * (point it at the visible label text).
 */
export function Switch({ checked, onChange, className, type = 'button', ...rest }: SwitchProps) {
  return (
    <button
      type={type}
      role="switch"
      aria-checked={checked}
      className={cx(styles.root, className)}
      onClick={() => onChange(!checked)}
      {...rest}
    >
      <span className={styles.thumb} aria-hidden="true" />
    </button>
  )
}
