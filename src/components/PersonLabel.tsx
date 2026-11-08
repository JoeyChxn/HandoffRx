import type { ReactNode } from 'react'
import { Avatar } from '../design-system'

/** A person's avatar (picture or initials) followed by their label, for table cells and lists. */
export function PersonLabel({
  name,
  src,
  size = 20,
  children,
}: {
  /** Name or email; initials are derived from it. */
  name: string
  src?: string
  size?: number
  children: ReactNode
}) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
      <Avatar name={name} src={src} size={size} />
      {children}
    </span>
  )
}
