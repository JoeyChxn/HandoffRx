import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Icon, Typography } from '../../design-system'
import { useWorkspace } from '../../workspace/useWorkspace'
import shell from '../AppShell.module.css'
import styles from './Settings.module.css'

/** Settings has its own sidebar (Linear-style); the main app nav is one click away. */
export function SettingsShell({ children }: { children: ReactNode }) {
  const ws = useWorkspace()
  const isOrgAdmin = ws.organization?.role === 'ADMIN'

  return (
    <div className={shell.shell}>
      <aside className={shell.sidebar}>
        <Link to="/" className={styles.backLink}>
          <Icon name="backToApp" />
          Back to app
        </Link>

        <nav className={shell.section} aria-label="Personal settings">
          <Typography variant="overline" color="muted" className={shell.heading}>
            Personal
          </Typography>
          <NavLink className={shell.navItem} to="/settings/account">
            <Icon name="account" />
            Account
          </NavLink>
        </nav>

        {isOrgAdmin && (
          <nav className={shell.section} aria-label="Organization settings">
            <Typography variant="overline" color="muted" className={shell.heading} noWrap>
              {ws.organization?.name ?? 'Organization'}
            </Typography>
            <NavLink className={shell.navItem} to="/settings/organization">
              <Icon name="organization" />
              General
            </NavLink>
          </nav>
        )}
      </aside>

      <main className={shell.main}>
        <div className={styles.scroll}>{children}</div>
      </main>
    </div>
  )
}
