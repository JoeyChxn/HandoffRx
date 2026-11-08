import { AppShell } from '../components/AppShell'
import {
  Alert,
  Button,
  Chip,
  CircularProgress,
  DescriptionList,
  EmptyState,
  Typography,
} from '../design-system'
import { useWorkspace } from '../workspace/useWorkspace'

export default function Dashboard() {
  const ws = useWorkspace()

  return (
    <AppShell title="Dashboard">
      {ws.status === 'loading' && (
        <EmptyState>
          <CircularProgress />
        </EmptyState>
      )}

      {ws.status === 'error' && (
        <EmptyState action={<Button onClick={ws.reload}>Retry</Button>}>
          <Alert severity="error">{ws.error}</Alert>
        </EmptyState>
      )}

      {ws.status === 'ready' && !ws.organization && (
        <EmptyState
          title="No organization yet"
          description="You are not a member of any organization yet."
        />
      )}

      {ws.status === 'ready' && ws.organization && (
        <DescriptionList
          items={[
            {
              label: 'Organization',
              value: ws.organization.name ?? ws.organization.organizationId,
            },
            {
              label: 'Role',
              value: <Chip label={ws.organization.role.toLowerCase()} />,
            },
            {
              label: 'Location',
              value: ws.location ? (
                `${ws.location.name ?? ws.location.locationId}${ws.location.city ? `, ${ws.location.city}` : ''}`
              ) : (
                <Typography color="muted">No location selected</Typography>
              ),
            },
          ]}
        />
      )}
    </AppShell>
  )
}
