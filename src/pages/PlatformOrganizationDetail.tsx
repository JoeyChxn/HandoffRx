import { Link, useParams } from 'react-router-dom'
import {
  usePlatformOrganizationDetails,
  usePlatformOrganization,
  useUpdateOrganization,
} from '../api/queries'
import { AppShell } from '../components/AppShell'
import { PersonLabel } from '../components/PersonLabel'
import {
  Alert,
  Button,
  Chip,
  CircularProgress,
  DescriptionList,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableEmpty,
  TableHead,
  TableRow,
  Typography,
} from '../design-system'
import styles from './PlatformOrganizationDetail.module.css'

function StatusChip({ status, active = 'ACTIVE' }: { status?: string; active?: string }) {
  return (
    <Chip
      variant="dot"
      color={status === active ? 'success' : status === 'DISABLED' ? 'danger' : status === 'INVITED' ? 'warning' : status === 'INACTIVE' ? 'danger' : 'default'}
      label={status ? status[0] + status.slice(1).toLowerCase() : 'Unknown'}
    />
  )
}

export default function PlatformOrganizationDetail() {
  const { organizationId = '' } = useParams()
  const orgQuery = usePlatformOrganization(organizationId)
  const detailsQuery = usePlatformOrganizationDetails(organizationId)
  const updateOrg = useUpdateOrganization()

  const org = orgQuery.data
  const inactive = org?.status === 'INACTIVE'
  const details = detailsQuery.data

  return (
    <AppShell
      title={org?.name ?? 'Organization'}
      actions={
        org && (
          <Button
            variant={inactive ? 'outlined' : 'text'}
            color={inactive ? 'neutral' : 'danger'}
            loading={updateOrg.isPending}
            onClick={() =>
              updateOrg.mutate({ organizationId, changes: { status: inactive ? 'ACTIVE' : 'INACTIVE' } })
            }
          >
            {inactive ? 'Activate' : 'Deactivate'}
          </Button>
        )
      }
    >
      <Stack spacing={8}>
        <Link className={styles.back} to="/platform">← Platform admin</Link>

        {updateOrg.error && <Alert severity="error">{updateOrg.error.message}</Alert>}
        {orgQuery.isPending && <CircularProgress />}
        {orgQuery.error && <Alert severity="error">{orgQuery.error.message}</Alert>}

        {org && (
          <Paper padding="sm">
            <DescriptionList
              items={[
                { label: 'Name', value: org.name ?? '—' },
                { label: 'ID', value: <Typography variant="mono">{org.organizationId}</Typography> },
                { label: 'Status', value: <StatusChip status={org.status} /> },
              ]}
            />
          </Paper>
        )}

        {org && detailsQuery.isError && (
          <Alert severity="error">{detailsQuery.error.message}</Alert>
        )}
        {org && detailsQuery.isPending && <CircularProgress />}

        {details && (
          <>
            <Stack component="section" spacing={3}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Typography variant="h2">Staff</Typography>
                <Chip variant="soft" label={details.users.length} />
              </Stack>
              <TableContainer>
                <Table aria-label="Staff">
                  <TableHead>
                    <TableRow>
                      <TableCell>Email</TableCell>
                      <TableCell hideBelow="sm">Name</TableCell>
                      <TableCell width={90}>Role</TableCell>
                      <TableCell width={110}>Status</TableCell>
                      <TableCell hideBelow="sm">Locations</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {details.users.length === 0 && <TableEmpty colSpan={5}>No staff yet</TableEmpty>}
                    {details.users.map((u) => (
                      <TableRow key={u.userId}>
                        <TableCell>
                          <PersonLabel name={u.email ?? ''} src={u.avatarUrl}>
                            {u.email}
                          </PersonLabel>
                        </TableCell>
                        <TableCell hideBelow="sm">
                          {[u.givenName, u.familyName].filter(Boolean).join(' ') || '—'}
                        </TableCell>
                        <TableCell>{u.role[0] + u.role.slice(1).toLowerCase()}</TableCell>
                        <TableCell>
                          <StatusChip status={u.status} />
                        </TableCell>
                        <TableCell hideBelow="sm">
                          {u.locationIds
                            .map((id) => details.locations.find((l) => l.locationId === id)?.name ?? id)
                            .join(', ') || '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Stack>

            <Stack component="section" spacing={3}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Typography variant="h2">Locations</Typography>
                <Chip variant="soft" label={details.locations.length} />
              </Stack>
              <TableContainer>
                <Table aria-label="Locations">
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell hideBelow="sm">Address</TableCell>
                      <TableCell width={110}>Status</TableCell>
                      <TableCell width={90}>Staff</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {details.locations.length === 0 && (
                      <TableEmpty colSpan={4}>No locations yet</TableEmpty>
                    )}
                    {details.locations.map((l) => (
                      <TableRow key={l.locationId}>
                        <TableCell>
                          <Link
                            className={styles.link}
                            to={`/platform/organizations/${organizationId}/locations/${l.locationId}`}
                          >
                            {l.name ?? l.locationId}
                          </Link>
                        </TableCell>
                        <TableCell hideBelow="sm">
                          {[l.addressLine1, l.city, l.province, l.postalCode].filter(Boolean).join(', ') || '—'}
                        </TableCell>
                        <TableCell>
                          <StatusChip status={l.status} />
                        </TableCell>
                        <TableCell>{l.assignedUsers.length}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Stack>
          </>
        )}
      </Stack>
    </AppShell>
  )
}
