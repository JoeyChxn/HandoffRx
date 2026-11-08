import { useId, type ReactNode, type SelectHTMLAttributes } from 'react'
import { cx } from '../cx'
import styles from './Field.module.css'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  options: SelectOption[]
  label?: ReactNode
  /** `outlined` is a boxed field; `standard` is borderless until hovered. */
  variant?: 'outlined' | 'standard'
  size?: 'small' | 'medium' | 'large'
  fullWidth?: boolean
}

/** Native <select>, so keyboard, mobile pickers and a11y come for free. */
export function Select({
  options,
  label,
  variant = 'outlined',
  size = 'medium',
  fullWidth = true,
  id,
  className,
  ...rest
}: SelectProps) {
  const autoId = useId()
  const selectId = id ?? autoId

  return (
    <div className={cx(styles.field, fullWidth && styles.fullWidth, className)}>
      {label && (
        <label className={styles.label} htmlFor={selectId}>
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={cx(styles.control, styles.select, styles[size], styles[variant])}
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
