import { useIsMutating } from '@tanstack/react-query'
import { useId, useState, type ReactNode } from 'react'
import { settingsMutationKey } from '../../api/queries'
import { Alert, cx, TextField, Typography, type TextFieldProps } from '../../design-system'
import styles from './Settings.module.css'

/** Page title + a "Saving…" hint while any settings change is in flight. */
export function SettingsPage({
  title,
  error,
  children,
}: {
  title: string
  error?: Error | null
  children: ReactNode
}) {
  const saving = useIsMutating({ mutationKey: settingsMutationKey }) > 0
  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>{title}</h1>
        <Typography variant="caption" color="muted" className={styles.saving} aria-live="polite">
          {saving ? 'Saving…' : ''}
        </Typography>
      </header>
      {error && (
        <Alert severity="error" className={styles.pageAlert}>
          Couldn't save: {error.message}
        </Alert>
      )}
      {children}
    </div>
  )
}

/** Optional heading over a card of rows. */
export function SettingsSection({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      {title && (
        <Typography variant="h3" component="h2" className={styles.sectionTitle}>
          {title}
        </Typography>
      )}
      <div className={styles.card}>{children}</div>
    </section>
  )
}

/**
 * Label + description on the left, control on the right.
 * `children` receives the label's id, so the control can use aria-labelledby.
 */
export function SettingsRow({
  label,
  description,
  children,
}: {
  label: ReactNode
  description?: ReactNode
  children: ReactNode | ((labelId: string) => ReactNode)
}) {
  const labelId = useId()
  return (
    <div className={styles.row}>
      <div className={styles.rowText}>
        <div id={labelId} className={styles.rowLabel}>
          {label}
        </div>
        {description && <div className={styles.rowDescription}>{description}</div>}
      </div>
      <div className={styles.rowControl}>
        {typeof children === 'function' ? children(labelId) : children}
      </div>
    </div>
  )
}

interface AutosaveTextFieldProps extends Omit<TextFieldProps, 'value' | 'onChange' | 'defaultValue'> {
  value: string
  onSave(value: string): void
  width?: 'wide' | 'narrow'
}

/**
 * Saves when the field loses focus (or on Enter); Escape reverts.
 * Remounts when the saved value changes (e.g. a failed save rolls back), so the
 * draft never drifts from the server value.
 */
export function AutosaveTextField(props: AutosaveTextFieldProps) {
  return <AutosaveTextFieldInner key={props.value} {...props} />
}

function AutosaveTextFieldInner({
  value,
  onSave,
  width = 'wide',
  required,
  className,
  ...rest
}: AutosaveTextFieldProps) {
  const [draft, setDraft] = useState(value)

  function commit() {
    const next = draft.trim()
    if (next === value) return
    if (required && !next) {
      setDraft(value)
      return
    }
    onSave(next)
  }

  return (
    <TextField
      {...rest}
      required={required}
      fullWidth={false}
      value={draft}
      className={cx(width === 'wide' ? styles.controlWide : styles.controlNarrow, className)}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
        if (e.key === 'Escape') {
          setDraft(value)
          // Blur after the reset, so commit() sees the reverted draft.
          requestAnimationFrame(() => (e.target as HTMLInputElement).blur())
        }
      }}
    />
  )
}
