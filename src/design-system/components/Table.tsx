import {
  createContext,
  useContext,
  type HTMLAttributes,
  type ReactNode,
  type TdHTMLAttributes,
} from 'react'
import { cx } from '../cx'
import styles from './Table.module.css'

/**
 * MUI-style table parts. Cells inside <TableHead> render as <th> automatically.
 *
 *   <TableContainer>
 *     <Table aria-label="Users">
 *       <TableHead><TableRow><TableCell>Email</TableCell></TableRow></TableHead>
 *       <TableBody><TableRow><TableCell>a@b.com</TableCell></TableRow></TableBody>
 *     </Table>
 *   </TableContainer>
 */

const HeadContext = createContext(false)

export function TableContainer({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx(styles.container, className)} {...rest} />
}

export function Table({ className, ...rest }: HTMLAttributes<HTMLTableElement>) {
  return <table className={cx(styles.table, className)} {...rest} />
}

export function TableHead({ className, ...rest }: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <HeadContext.Provider value={true}>
      <thead className={cx(styles.head, className)} {...rest} />
    </HeadContext.Provider>
  )
}

export function TableBody({ className, ...rest }: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cx(styles.body, className)} {...rest} />
}

export function TableRow({ className, ...rest }: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={cx(styles.row, className)} {...rest} />
}

export interface TableCellProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
  align?: 'left' | 'center' | 'right'
  /** Column width, e.g. 110 or '30%'. Set it on the header cell. */
  width?: number | string
  /** Hide this column on phone-width screens. Set on the header and body cells. */
  hideBelow?: 'sm'
  /** Holds row action buttons, which appear on row hover. */
  actions?: boolean
}

export function TableCell({
  align,
  width,
  hideBelow,
  actions,
  className,
  style,
  ...rest
}: TableCellProps) {
  const isHead = useContext(HeadContext)
  const Component = isHead ? 'th' : 'td'
  return (
    <Component
      scope={isHead ? 'col' : undefined}
      className={cx(
        styles.cell,
        (align === 'right' || actions) && styles.right,
        align === 'center' && styles.center,
        actions && styles.actions,
        hideBelow === 'sm' && styles.hideBelowSm,
        className,
      )}
      style={{ width, ...style }}
      {...rest}
    />
  )
}

/** Full-width row for loading / empty states. */
export function TableEmpty({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className={cx(styles.cell, styles.empty)}>
        {children}
      </td>
    </tr>
  )
}
