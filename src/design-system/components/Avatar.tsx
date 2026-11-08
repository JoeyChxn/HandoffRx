import { useState } from 'react'
import { cx } from '../cx'
import styles from './Avatar.module.css'

export interface AvatarProps {
  /** Full name or email; initials are derived from it. */
  name: string
  size?: number
  /** Picture URL; falls back to initials when absent or if it fails to load. */
  src?: string
  className?: string
}

function initials(name: string) {
  const words = name.split(/[\s@._-]+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (name.includes('@') || words.length === 1) return words[0][0]
  return words[0][0] + words[words.length - 1][0]
}

export function Avatar({ name, size = 22, src, className }: AvatarProps) {
  // Remember which URL failed so a new URL (e.g. a re-signed one) gets a fresh try.
  const [failedSrc, setFailedSrc] = useState<string>()
  const showImage = !!src && src !== failedSrc

  return (
    <span
      aria-hidden="true"
      className={cx(styles.root, showImage && styles.hasImage, className)}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.45) }}
    >
      {showImage ? (
        <img src={src} alt="" className={styles.image} onError={() => setFailedSrc(src)} />
      ) : (
        initials(name)
      )}
    </span>
  )
}
