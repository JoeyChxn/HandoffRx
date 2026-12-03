import type { ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useUnreadCount } from '../api/queries'
import { useAuth } from '../auth/useAuth'
import { Avatar, Button, Icon, IconButton, Select, Typography } from '../design-system'
import { useWorkspace } from '../workspace/useWorkspace'
import styles from './AppShell.module.css'
import { Logo } from './Logo'

/**
 * Sidebar + inset main panel shared by every signed-in page.
 * With a `title`, the panel gets a header bar and a padded, scrolling body.
 * Without one, `children` fill the whole panel (for multi-pane pages like Inbox).
 */
export function AppShell({
  title,
  actions,
  children,
}: {
  title?: string
  actions?: ReactNode
  children: ReactNode
}) {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const ws = useWorkspace()
  const unread = useUnreadCount()

  const name = [ws.profile?.givenName, ws.profile?.familyName].filter(Boolean).join(' ')
  const displayName = name || ws.profile?.email || ''

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        {ws.organizations.length > 0 && ws.organization ? (
          <div className={styles.orgSwitcher}>
            <Avatar
              variant="rounded"
              name={ws.organization.name ?? ws.organization.organizationId}
              src={ws.organization.logoUrl}
              size={20}
            />
            <Select
            variant="standard"
            size="small"
            aria-label="Organization"
            value={ws.organization.organizationId}
            onChange={(e) => ws.selectOrganization(e.target.value)}
            options={ws.organizations.map((o) => ({
              value: o.organizationId,
              label: o.name ?? o.organizationId,
            }))}
            />
          </div>
        ) : (
          <div className={styles.brand}>
            <Logo className={styles.brandLogo} />
            <Typography variant="h3">HandoffRx</Typography>
          </div>
        )}

        <nav className={styles.section}>
          <NavLink className={styles.navItem} to="/inbox">
            <Icon name="inbox" />
            Inbox
            {unread > 0 && (
              <span className={styles.navCount} aria-label={`${unread} unread`}>
                {unread}
              </span>
            )}
          </NavLink>
          <NavLink className={styles.navItem} to="/" end>
            <Icon name="home" />
            Dashboard
          </NavLink>
          {ws.organization?.role === 'ADMIN' && (
            <NavLink className={styles.navItem} to="/organization">
              <Icon name="organization" />
              Organization
            </NavLink>
          )}
          {ws.isPlatformAdmin && (
            <NavLink className={styles.navItem} to="/platform">
              <Icon name="platform" />
              Platform admin
            </NavLink>
          )}
        </nav>

        {ws.organization && (
          <div className={styles.section}>
            <Typography variant="overline" color="muted" className={styles.heading}>
              Location
            </Typography>
            <Select
              aria-label="Location"
              value={ws.location?.locationId ?? ''}
              onChange={(e) => ws.selectLocation(e.target.value)}
              disabled={ws.organization.locations.length === 0}
              options={
                ws.organization.locations.length === 0
                  ? [{ value: '', label: 'No locations' }]
                  : ws.organization.locations.map((l) => ({
                      value: l.locationId,
                      label: l.name ?? l.locationId,
                    }))
              }
            />
          </div>
        )}

        <div className={styles.footer}>
          <Avatar name={displayName} src={ws.profile?.avatarUrl} />
          <Typography color="secondary" noWrap title={displayName} className={styles.user}>
            {displayName}
          </Typography>
          <IconButton icon="settings" label="Settings" tooltipSide="top" onClick={() => navigate('/settings')} />
          <Button variant="text" onClick={signOut}>
            Log out
          </Button>
        </div>
      </aside>

      <main className={styles.main}>
        {title === undefined ? (
          children
        ) : (
          <>
            <header className={styles.header}>
              <Typography variant="h3" component="h1">
                {title}
              </Typography>
              {actions && <div className={styles.actions}>{actions}</div>}
            </header>
            <div className={styles.body}>{children}</div>
          </>
        )}
      </main>
    </div>
  )
}
