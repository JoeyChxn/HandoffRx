import { cx } from '../cx'
import styles from './CircularProgress.module.css'

export interface CircularProgressProps {
  /** Diameter in px. */
  size?: number
  className?: string
  'aria-label'?: string
}

export function CircularProgress({
  size = 18,
  className,
  'aria-label': ariaLabel = 'Loading',
}: CircularProgressProps) {
  return (
    <span
      role="progressbar"
      aria-label={ariaLabel}
      className={cx(styles.root, className)}
      style={{ width: size, height: size }}
    />
  )
}
