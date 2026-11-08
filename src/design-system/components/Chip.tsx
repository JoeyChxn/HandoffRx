import type { ReactNode } from 'react'
import { cx } from '../cx'
import styles from './Chip.module.css'

export interface ChipProps {
  label: ReactNode
  /**
   * `outlined` / `soft` are pills. `dot` is a status indicator: a coloured dot
   * followed by the label (not in MUI; this is Linear's status style).
   */
  variant?: 'outlined' | 'soft' | 'dot'
  color?: 'default' | 'primary' | 'success' | 'warning' | 'danger'
  className?: string
}

export function Chip({ label, variant = 'outlined', color = 'default', className }: ChipProps) {
  return (
    <span className={cx(styles.root, styles[variant], styles[color], className)}>
      {variant === 'dot' && <span className={styles.dotMark} aria-hidden="true" />}
      {label}
    </span>
  )
}
