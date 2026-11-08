import type { ReactNode } from 'react'
import { cx } from '../cx'
import styles from './EmptyState.module.css'

export interface EmptyStateProps {
  title?: ReactNode
  description?: ReactNode
  /** Usually a Button. */
  action?: ReactNode
  /** Shown above the title, e.g. a CircularProgress or Alert. */
  children?: ReactNode
  className?: string
}

/** Centred placeholder for a view with nothing to show. */
export function EmptyState({ title, description, action, children, className }: EmptyStateProps) {
  return (
    <div className={cx(styles.root, className)}>
      {children}
      {title && <p className={styles.title}>{title}</p>}
      {description && <p>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
