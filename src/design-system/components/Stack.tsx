import type { CSSProperties, ElementType, HTMLAttributes } from 'react'

export interface StackProps extends HTMLAttributes<HTMLElement> {
  direction?: 'row' | 'column'
  /** Gap in 4px steps, like MUI's `spacing` (spacing={2} → 8px). */
  spacing?: number
  alignItems?: CSSProperties['alignItems']
  justifyContent?: CSSProperties['justifyContent']
  wrap?: boolean
  component?: ElementType
}

/** One-dimensional flex layout. */
export function Stack({
  direction = 'column',
  spacing = 0,
  alignItems,
  justifyContent,
  wrap,
  component: Component = 'div',
  style,
  ...rest
}: StackProps) {
  return (
    <Component
      style={{
        display: 'flex',
        flexDirection: direction,
        gap: spacing * 4,
        alignItems,
        justifyContent,
        flexWrap: wrap ? 'wrap' : undefined,
        minWidth: 0,
        ...style,
      }}
      {...rest}
    />
  )
}
