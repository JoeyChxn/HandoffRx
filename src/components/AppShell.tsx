import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { Avatar, Button, Select, Typography } from '../design-system'
import { useWorkspace } from '../workspace/useWorkspace'
import styles from './AppShell.module.css'

function HomeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.75 6.5 8 2.5l5.25 4v6.25a.75.75 0 0 1-.75.75h-3v-4h-3v4h-3a.75.75 0 0 1-.75-.75z" />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 1.75 2.75 3.75v4c0 3.1 2.2 5.4 5.25 6.5 3.05-1.1 5.25-3.4 5.25-6.5v-4z" />
    </svg>
  )
}

/** Sidebar + inset main panel shared by every signed-in page. */
export function AppShell({
  title,
  actions,
  children,
}: {
  title: string
  actions?: ReactNode
  children: ReactNode
}) {
  const { signOut } = useAuth()
  const ws = useWorkspace()

  const name = [ws.profile?.givenName, ws.profile?.familyName].filter(Boolean).join(' ')
  const displayName = name || ws.profile?.email || ''

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        {ws.organizations.length > 0 && ws.organization ? (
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
        ) : (
          <Typography variant="h3" className={styles.brand}>
            Pharmacy Handoff
          </Typography>
        )}

        <nav className={styles.section}>
          <NavLink className={styles.navItem} to="/" end>
            <HomeIcon />
            Dashboard
          </NavLink>
          {ws.isPlatformAdmin && (
            <NavLink className={styles.navItem} to="/platform">
              <ShieldIcon />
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
          <Avatar name={displayName} />
          <Typography color="secondary" noWrap title={displayName} className={styles.user}>
            {displayName}
          </Typography>
          <Button variant="text" onClick={signOut}>
            Log out
          </Button>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.header}>
          <Typography variant="h3" component="h1">
            {title}
          </Typography>
          {actions && <div className={styles.actions}>{actions}</div>}
        </header>
        <div className={styles.body}>{children}</div>
      </main>
    </div>
  )
}
