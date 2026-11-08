import { cx } from '../cx'
import styles from './Avatar.module.css'

export interface AvatarProps {
  /** Full name or email; initials are derived from it. */
  name: string
  size?: number
  className?: string
}

function initials(name: string) {
  const words = name.split(/[\s@._-]+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (name.includes('@') || words.length === 1) return words[0][0]
  return words[0][0] + words[words.length - 1][0]
}

export function Avatar({ name, size = 22, className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cx(styles.root, className)}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.45) }}
    >
      {initials(name)}
    </span>
  )
}
