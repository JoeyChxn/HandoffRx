import type { ElementType, HTMLAttributes } from 'react'
import { cx } from '../cx'
import styles from './Typography.module.css'

export type TypographyVariant = 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'overline' | 'mono'

const defaultElement: Record<TypographyVariant, ElementType> = {
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  body: 'p',
  caption: 'span',
  overline: 'span',
  mono: 'span',
}

export interface TypographyProps extends HTMLAttributes<HTMLElement> {
  variant?: TypographyVariant
  color?: 'primary' | 'secondary' | 'muted' | 'danger' | 'inherit'
  /** Override the rendered element, like MUI's `component` prop. */
  component?: ElementType
  weight?: 'regular' | 'medium'
  align?: 'left' | 'center'
  noWrap?: boolean
}

export function Typography({
  variant = 'body',
  color = 'inherit',
  component,
  weight,
  align,
  noWrap,
  className,
  ...rest
}: TypographyProps) {
  const Component = component ?? defaultElement[variant]
  return (
    <Component
      className={cx(
        styles.root,
        styles[variant],
        styles[color],
        weight === 'medium' && styles.medium,
        align === 'center' && styles.center,
        noWrap && styles.noWrap,
        className,
      )}
      {...rest}
    />
  )
}
