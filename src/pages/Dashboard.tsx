import { useAuth } from '../auth/useAuth'
import { useWorkspace } from '../workspace/useWorkspace'

export default function Dashboard() {
  const { signOut } = useAuth()
  const ws = useWorkspace()

  const name = [ws.profile?.givenName, ws.profile?.familyName].filter(Boolean).join(' ')

  return (
    <div>
      <header>
        {ws.organizations.length > 0 && ws.organization && (
          <>
            <label>
              Organization
              <select
                value={ws.organization.organizationId}
                onChange={(e) => ws.selectOrganization(e.target.value)}
              >
                {ws.organizations.map((o) => (
                  <option key={o.organizationId} value={o.organizationId}>
                    {o.name ?? o.organizationId}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Location
              <select
                value={ws.location?.locationId ?? ''}
                onChange={(e) => ws.selectLocation(e.target.value)}
                disabled={ws.organization.locations.length === 0}
              >
                {ws.organization.locations.length === 0 && <option value="">No locations</option>}
                {ws.organization.locations.map((l) => (
                  <option key={l.locationId} value={l.locationId}>
                    {l.name ?? l.locationId}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
        <span>{name || ws.profile?.email}</span>
        <button onClick={signOut}>Log out</button>
      </header>

      <main>
        <h1>Dashboard</h1>
        {ws.status === 'loading' && <p>Loading…</p>}
        {ws.status === 'error' && (
          <p role="alert">
            {ws.error} <button onClick={ws.reload}>Retry</button>
          </p>
        )}
        {ws.status === 'ready' && !ws.organization && (
          <p>You are not a member of any organization yet.</p>
        )}
        {ws.status === 'ready' && ws.organization && (
          <>
            <p>
              {ws.organization.name} ({ws.organization.role})
            </p>
            <p>
              {ws.location
                ? `${ws.location.name}${ws.location.city ? `, ${ws.location.city}` : ''}`
                : 'No location selected'}
            </p>
          </>
        )}
      </main>
    </div>
  )
}
