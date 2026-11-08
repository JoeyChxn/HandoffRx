import { CircularProgress } from '../design-system'
import styles from './AppShell.module.css'

export function FullScreenLoader() {
  return (
    <div className={styles.screenCenter}>
      <CircularProgress />
    </div>
  )
}
