import type { ButtonHTMLAttributes } from 'react'
import { cx } from '../cx'
import type { IconName } from '../icons'
import { CircularProgress } from './CircularProgress'
import { Icon } from './Icon'
import styles from './IconButton.module.css'

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'children'> {
  icon: IconName
  /** Required: read by screen readers and shown as a tooltip. */
  label: string
  size?: 'small' | 'medium'
  /** Colour of the hover (danger) or pressed (primary) state. */
  color?: 'neutral' | 'primary' | 'danger'
  /** Makes it a toggle; the pressed state is highlighted. */
  pressed?: boolean
  loading?: boolean
  /** Which edge the tooltip lines up with. Use `end` for buttons near a right edge. */
  tooltipAlign?: 'center' | 'start' | 'end'
  /** Which side the tooltip opens on. Use `top` for buttons near a bottom edge. */
  tooltipSide?: 'bottom' | 'top'
}

/** Square icon-only button with a tooltip, like MUI's IconButton. */
export function IconButton({
  icon,
  label,
  size = 'small',
  color = 'neutral',
  pressed,
  loading,
  tooltipAlign = 'center',
  tooltipSide = 'bottom',
  disabled,
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      aria-pressed={pressed}
      aria-busy={loading || undefined}
      data-tooltip={label}
      disabled={disabled || loading}
      className={cx(
        styles.root,
        styles[size],
        styles[color],
        tooltipAlign !== 'center' && styles[tooltipAlign],
        tooltipSide === 'top' && styles.top,
        className,
      )}
      {...rest}
    >
      {loading ? <CircularProgress size={14} /> : <Icon name={icon} size={16} />}
    </button>
  )
}
