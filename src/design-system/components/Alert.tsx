import type { ReactNode } from 'react'
import { cx } from '../cx'
import styles from './Alert.module.css'

export interface AlertProps {
  severity?: 'error' | 'warning' | 'success' | 'info'
  /** Optional trailing control, e.g. a Retry button. */
  action?: ReactNode
  children: ReactNode
  className?: string
}

export function Alert({ severity = 'info', action, children, className }: AlertProps) {
  const urgent = severity === 'error' || severity === 'warning'
  return (
    <div role={urgent ? 'alert' : 'status'} className={cx(styles.root, styles[severity], className)}>
      <span className={styles.message}>{children}</span>
      {action}
    </div>
  )
}
