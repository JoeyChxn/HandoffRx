import type { CSSProperties, InputHTMLAttributes } from 'react'
import { cx } from '../cx'
import styles from './Slider.module.css'

export interface SliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange' | 'min' | 'max'> {
  value: number
  onChange(value: number): void
  min?: number
  max?: number
}

/** Range slider, like MUI's Slider (single value). Native input, so keys and a11y work. */
export function Slider({ value, onChange, min = 0, max = 100, step = 1, className, style, ...rest }: SliderProps) {
  const fill = `${((value - min) / (max - min)) * 100}%`
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className={cx(styles.root, className)}
      style={{ '--fill': fill, ...style } as CSSProperties}
      {...rest}
    />
  )
}
