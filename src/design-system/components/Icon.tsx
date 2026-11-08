import { Icon as IconifyIcon } from '@iconify/react'
import { icons, type IconName } from '../icons'

export interface IconProps {
  name: IconName
  /** Size in px (width and height). */
  size?: number
  className?: string
  /** Only for icons that carry meaning on their own. Otherwise hidden from screen readers. */
  'aria-label'?: string
}

/** An icon from the registry in design-system/icons.ts. Inherits text colour. */
export function Icon({ name, size = 16, className, 'aria-label': label }: IconProps) {
  return (
    <IconifyIcon
      icon={icons[name]}
      width={size}
      height={size}
      className={className}
      style={{ flex: 'none' }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  )
}
