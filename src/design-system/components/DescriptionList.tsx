import { Fragment, type ReactNode } from 'react'
import { cx } from '../cx'
import styles from './DescriptionList.module.css'

export interface DescriptionListItem {
  label: ReactNode
  value: ReactNode
}

/** Label / value pairs, like the properties pane on a Linear issue. */
export function DescriptionList({
  items,
  className,
}: {
  items: DescriptionListItem[]
  className?: string
}) {
  return (
    <dl className={cx(styles.root, className)}>
      {items.map((item, i) => (
        <Fragment key={i}>
          <dt className={styles.term}>{item.label}</dt>
          <dd className={styles.detail}>{item.value}</dd>
        </Fragment>
      ))}
    </dl>
  )
}
