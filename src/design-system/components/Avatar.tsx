import { useState } from 'react'
import { cx } from '../cx'
import styles from './Avatar.module.css'

export interface AvatarProps {
  /** Full name or email; initials are derived from it. */
  name: string
  size?: number
  /** Picture URL; falls back to initials when absent or if it fails to load. */
  src?: string
  /** `circular` for people, `rounded` (rounded square) for organizations. Like MUI's Avatar. */
  variant?: 'circular' | 'rounded'
  className?: string
}

function initials(name: string) {
  const words = name.split(/[\s@._-]+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (name.includes('@') || words.length === 1) return words[0][0]
  return words[0][0] + words[words.length - 1][0]
}

/** Corner radius of `rounded` avatars, as a share of the size; matches the logo crop guide. */
export const ROUNDED_AVATAR_RADIUS = 0.22

export function Avatar({ name, size = 22, src, variant = 'circular', className }: AvatarProps) {
  // Remember which URL failed so a new URL (e.g. a re-signed one) gets a fresh try.
  const [failedSrc, setFailedSrc] = useState<string>()
  const showImage = !!src && src !== failedSrc

  return (
    <span
      aria-hidden="true"
      className={cx(styles.root, showImage && styles.hasImage, className)}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.45),
        borderRadius: variant === 'rounded' ? Math.round(size * ROUNDED_AVATAR_RADIUS) : undefined,
      }}
    >
      {showImage ? (
        <img src={src} alt="" className={styles.image} onError={() => setFailedSrc(src)} />
      ) : (
        initials(name)
      )}
    </span>
  )
}
