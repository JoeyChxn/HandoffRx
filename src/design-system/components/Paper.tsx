import type { HTMLAttributes } from 'react'
import { cx } from '../cx'
import styles from './Paper.module.css'

export interface PaperProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'outlined' | 'elevation'
  padding?: 'none' | 'sm' | 'md'
}

/** A raised surface for grouping content. */
export function Paper({ variant = 'outlined', padding = 'md', className, ...rest }: PaperProps) {
  return (
    <div className={cx(styles.root, styles[variant], styles[`pad-${padding}`], className)} {...rest} />
  )
}
