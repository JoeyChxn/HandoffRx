import { Link, useParams } from 'react-router-dom'
import { usePlatformUser, usePlatformUserOrganizations, useUpdateUser } from '../api/queries'
import { AppShell } from '../components/AppShell'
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

const formatDate = (iso?: string) => (iso ? new Date(iso).toLocaleString() : '—')
const titleCase = (value?: string) => (value ? value[0] + value.slice(1).toLowerCase() : 'Unknown')

export default function PlatformUserDetail() {
  const { userId = '' } = useParams()
  const userQuery = usePlatformUser(userId)
  const orgsQuery = usePlatformUserOrganizations(userId)
  const updateUser = useUpdateUser()

  const user = userQuery.data
  const disabled = user?.status === 'DISABLED'
  const fullName = [user?.givenName, user?.familyName].filter(Boolean).join(' ')

  return (
    <AppShell
      title={fullName || user?.email || 'User'}
      actions={
        user && (
          <Button
            variant={disabled ? 'outlined' : 'text'}
            color={disabled ? 'neutral' : 'danger'}
            loading={updateUser.isPending}
            onClick={() =>
              updateUser.mutate({ userId, changes: { status: disabled ? 'ACTIVE' : 'DISABLED' } })
            }
          >
            {disabled ? 'Enable' : 'Disable'}
          </Button>
        )
      }
    >
      <Stack spacing={8}>
        <Link className={styles.back} to="/platform">
          ← Platform admin
        </Link>

        {updateUser.error && <Alert severity="error">{updateUser.error.message}</Alert>}
        {userQuery.isPending && <CircularProgress />}
        {userQuery.error && <Alert severity="error">{userQuery.error.message}</Alert>}

        {user && (
          <Paper padding="sm">
            <DescriptionList
              items={[
                { label: 'Name', value: fullName || '—' },
                { label: 'Email', value: user.email ?? '—' },
                { label: 'ID', value: <Typography variant="mono">{user.userId}</Typography> },
                { label: 'Type', value: titleCase(user.userPoolType) },
                {
                  label: 'Status',
                  value: (
                    <Chip
                      variant="dot"
                      color={user.status === 'ACTIVE' ? 'success' : user.status === 'DISABLED' ? 'danger' : user.status === 'INVITED' ? 'warning' : user.status === 'INACTIVE' ? 'danger' : 'default'}
                      label={titleCase(user.status)}
                    />
                  ),
                },
                { label: 'Created', value: formatDate(user.createdAt) },
                { label: 'Updated', value: formatDate(user.updatedAt) },
              ]}
            />
          </Paper>
        )}

        {user && (
          <Stack component="section" spacing={3}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Typography variant="h2">Organizations</Typography>
              {orgsQuery.isSuccess && <Chip variant="soft" label={orgsQuery.data.length} />}
            </Stack>
            {orgsQuery.isPending && <CircularProgress />}
            {orgsQuery.error && <Alert severity="error">{orgsQuery.error.message}</Alert>}
            {orgsQuery.isSuccess && (
              <TableContainer>
                <Table aria-label="Organizations">
                  <TableHead>
                    <TableRow>
                      <TableCell>Organization</TableCell>
                      <TableCell width={90}>Role</TableCell>
                      <TableCell width={110}>Membership</TableCell>
                      <TableCell hideBelow="sm">Locations</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orgsQuery.data.length === 0 && (
                      <TableEmpty colSpan={4}>Not a member of any organization</TableEmpty>
                    )}
                    {orgsQuery.data.map((o) => (
                      <TableRow key={o.organizationId}>
                        <TableCell>
                          <Link
                            className={styles.link}
                            to={`/platform/organizations/${o.organizationId}`}
                          >
                            {o.name ?? o.organizationId}
                          </Link>
                          {o.organizationStatus === 'INACTIVE' && (
                            <Chip variant="soft" label="Inactive" />
                          )}
                        </TableCell>
                        <TableCell>{titleCase(o.role)}</TableCell>
                        <TableCell>{titleCase(o.membershipStatus)}</TableCell>
                        <TableCell hideBelow="sm">
                          {o.locations.length === 0
                            ? o.role === 'ADMIN'
                              ? 'All'
                              : '—'
                            : o.locations.map((l, i) => (
                                <span key={l.locationId}>
                                  {i > 0 && ', '}
                                  <Link
                                    className={styles.link}
                                    to={`/platform/organizations/${o.organizationId}/locations/${l.locationId}`}
                                  >
                                    {l.name ?? l.locationId}
                                  </Link>
                                </span>
                              ))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Stack>
        )}
      </Stack>
    </AppShell>
  )
}
