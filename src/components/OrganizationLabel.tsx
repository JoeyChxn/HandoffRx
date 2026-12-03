import type { ReactNode } from 'react'
import { Avatar } from '../design-system'

/** An organization's logo (rounded square, or initials) followed by its label. */
export function OrganizationLabel({
  name,
  src,
  size = 20,
  children,
}: {
  /** Organization name; initials are derived from it. */
  name: string
  src?: string
  size?: number
  children: ReactNode
}) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)', minWidth: 0 }}>
      <Avatar variant="rounded" name={name} src={src} size={size} />
      {children}
    </span>
  )
}
