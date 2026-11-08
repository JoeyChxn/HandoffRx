import { useEffect, useId, useRef, type ReactNode } from 'react'
import { cx } from '../cx'
import { IconButton } from './IconButton'
import { Typography } from './Typography'
import styles from './Dialog.module.css'

export interface DialogProps {
  open: boolean
  /** Called on Escape, the close button, or a click on the backdrop. */
  onClose(): void
  title: ReactNode
  /** Footer buttons, right-aligned. */
  actions?: ReactNode
  /** Block closing, e.g. while saving. */
  disableClose?: boolean
  children: ReactNode
  className?: string
}

/**
 * Modal dialog, like MUI's Dialog. Built on the native <dialog> element, so focus
 * trapping, Escape and the inert background come from the browser.
 */
export function Dialog({
  open,
  onClose,
  title,
  actions,
  disableClose,
  children,
  className,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const requestClose = () => {
    if (!disableClose) onClose()
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={cx(styles.root, className)}
      // Escape fires `cancel`; keep React in charge of whether it closes.
      onCancel={(e) => {
        e.preventDefault()
        requestClose()
      }}
      // A click on the dialog element itself (not its content) is the backdrop.
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose()
      }}
    >
      {open && (
        <>
          <header className={styles.header}>
            <Typography variant="h2" id={titleId} className={styles.title}>
              {title}
            </Typography>
            <IconButton icon="close" label="Close" tooltipAlign="end" disabled={disableClose} onClick={requestClose} />
          </header>
          <div className={styles.body}>{children}</div>
          {actions && <footer className={styles.actions}>{actions}</footer>}
        </>
      )}
    </dialog>
  )
}
