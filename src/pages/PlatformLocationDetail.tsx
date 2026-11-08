import { Link, useParams } from 'react-router-dom'
import { usePlatformLocation } from '../api/queries'
import { AppShell } from '../components/AppShell'
import { PersonLabel } from '../components/PersonLabel'
import {
  Alert,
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

const titleCase = (value?: string) => (value ? value[0] + value.slice(1).toLowerCase() : 'Unknown')

export default function PlatformLocationDetail() {
  const { organizationId = '', locationId = '' } = useParams()
  const query = usePlatformLocation(organizationId, locationId)

  const data = query.data
  const location = data?.location
  const address = [
    location?.addressLine1,
    location?.addressLine2,
    location?.city,
    location?.province,
    location?.postalCode,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <AppShell title={location?.name ?? 'Location'}>
      <Stack spacing={8}>
        <Link className={styles.back} to={`/platform/organizations/${organizationId}`}>
          ← Back
        </Link>

        {query.isPending && <CircularProgress />}
        {query.error && <Alert severity="error">{query.error.message}</Alert>}

        {location && data && (
          <>
            <Paper padding="sm">
              <DescriptionList
                items={[
                  { label: 'Name', value: location.name ?? '—' },
                  { label: 'ID', value: <Typography variant="mono">{location.locationId}</Typography> },
                  { label: 'Address', value: address || '—' },
                  { label: 'Phone', value: location.phone ?? '—' },
                  {
                    label: 'Status',
                    value: (
                      <Chip
                        variant="dot"
                        color={location.status === 'ACTIVE' ? 'success' : location.status === 'DISABLED' ? 'danger' : location.status === 'INVITED' ? 'warning' : location.status === 'INACTIVE' ? 'danger' : 'default'}
                        label={titleCase(location.status)}
                      />
                    ),
                  },
                ]}
              />
            </Paper>

            <Stack component="section" spacing={3}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Typography variant="h2">Assigned staff</Typography>
                <Chip variant="soft" label={data.assignedUsers.length} />
              </Stack>
              <TableContainer>
                <Table aria-label="Assigned staff">
                  <TableHead>
                    <TableRow>
                      <TableCell>Email</TableCell>
                      <TableCell hideBelow="sm">Name</TableCell>
                      <TableCell width={90}>Role</TableCell>
                      <TableCell width={110}>Assignment</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.assignedUsers.length === 0 && (
                      <TableEmpty colSpan={4}>No staff assigned</TableEmpty>
                    )}
                    {data.assignedUsers.map((u) => (
                      <TableRow key={u.userId}>
                        <TableCell>
                          <Link className={styles.link} to={`/platform/users/${u.userId}`}>
                            <PersonLabel name={u.email ?? u.userId} src={u.avatarUrl}>
                              {u.email ?? u.userId}
                            </PersonLabel>
                          </Link>
                        </TableCell>
                        <TableCell hideBelow="sm">
                          {[u.givenName, u.familyName].filter(Boolean).join(' ') || '—'}
                        </TableCell>
                        <TableCell>{u.role ? titleCase(u.role) : '—'}</TableCell>
                        <TableCell>{titleCase(u.status)}</TableCell>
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
