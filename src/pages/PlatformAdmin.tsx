import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  useCreateOrganization,
  usePlatformOrganizations,
  usePlatformUsers,
  useUpdateOrganization,
  useUpdateUser,
} from '../api/queries'
import { AppShell } from '../components/AppShell'
import { OrganizationLabel } from '../components/OrganizationLabel'
import { PersonLabel } from '../components/PersonLabel'
import {
  Alert,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableEmpty,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '../design-system'
import { PlatformAlertsSection } from './PlatformAlertsSection'
import styles from './PlatformAdmin.module.css'

function StatusChip({ status }: { status?: string }) {
  return (
    <Chip
      variant="dot"
      color={status === 'ACTIVE' ? 'success' : status === 'DISABLED' ? 'danger' : status === 'INVITED' ? 'warning' : status === 'INACTIVE' ? 'danger' : 'default'}
      label={status ? status[0] + status.slice(1).toLowerCase() : 'Unknown'}
    />
  )
}

function SectionHeader({ title, count }: { title: string; count?: number }) {
  return (
    <Stack direction="row" spacing={2} alignItems="center">
      <Typography variant="h2">{title}</Typography>
      {count !== undefined && <Chip variant="soft" label={count} />}
    </Stack>
  )
}

export default function PlatformAdmin() {
  const orgsQuery = usePlatformOrganizations()
  const usersQuery = usePlatformUsers()
  const createOrg = useCreateOrganization()
  const updateOrg = useUpdateOrganization()
  const updateUser = useUpdateUser()
  const [newOrg, setNewOrg] = useState({ organizationName: '', adminEmail: '' })

  const organizations = orgsQuery.data ?? []
  const users = usersQuery.data ?? []
  const error =
    createOrg.error ?? updateOrg.error ?? updateUser.error ?? orgsQuery.error ?? usersQuery.error

  // Only the row being changed shows a spinner.
  const pendingOrgId = updateOrg.isPending ? updateOrg.variables?.organizationId : undefined
  const pendingUserId = updateUser.isPending ? updateUser.variables?.userId : undefined

  // A new action replaces any earlier failure message.
  const clearErrors = () => {
    for (const m of [createOrg, updateOrg, updateUser]) if (m.isError) m.reset()
  }

  const onCreate = (e: SubmitEvent) => {
    e.preventDefault()
    clearErrors()
    createOrg.mutate(newOrg, {
      onSuccess: () => setNewOrg({ organizationName: '', adminEmail: '' }),
    })
  }

  const loadingRow = (
    <TableEmpty colSpan={4}>
      <CircularProgress />
    </TableEmpty>
  )

  return (
    <AppShell title="Platform admin">
      <Stack spacing={8} className={styles.page}>
        {error && <Alert severity="error">{error.message}</Alert>}

        <Stack component="section" spacing={3}>
          <SectionHeader title="Organizations" count={orgsQuery.isSuccess ? organizations.length : undefined} />

          <Paper padding="sm">
            <form className={styles.createForm} onSubmit={onCreate}>
              <TextField
                aria-label="Organization name"
                placeholder="Organization name"
                value={newOrg.organizationName}
                onChange={(e) => setNewOrg({ ...newOrg, organizationName: e.target.value })}
                required
              />
              <TextField
                type="email"
                aria-label="Admin email"
                placeholder="Admin email"
                value={newOrg.adminEmail}
                onChange={(e) => setNewOrg({ ...newOrg, adminEmail: e.target.value })}
                required
              />
              <Button type="submit" variant="contained" color="primary" size="medium" loading={createOrg.isPending}>
                Create organization
              </Button>
            </form>
          </Paper>

          <TableContainer>
            <Table aria-label="Organizations">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell hideBelow="sm">ID</TableCell>
                  <TableCell width={110}>Status</TableCell>
                  <TableCell width={110} aria-label="Actions" />
                </TableRow>
              </TableHead>
              <TableBody>
                {orgsQuery.isPending && loadingRow}
                {orgsQuery.isSuccess && organizations.length === 0 && (
                  <TableEmpty colSpan={4}>No organizations yet</TableEmpty>
                )}
                {organizations.map((o) => {
                  const inactive = o.status === 'INACTIVE'
                  return (
                    <TableRow key={o.organizationId}>
                      <TableCell>
                        <Link className={styles.orgLink} to={`/platform/organizations/${o.organizationId}`}>
                          <OrganizationLabel name={o.name ?? o.organizationId} src={o.logoUrl}>
                            {o.name ? (
                              <Typography weight="medium" component="span" noWrap>
                                {o.name}
                              </Typography>
                            ) : (
                              <Typography color="muted" component="span">
                                Untitled
                              </Typography>
                            )}
                          </OrganizationLabel>
                        </Link>
                      </TableCell>
                      <TableCell hideBelow="sm" title={o.organizationId}>
                        <Typography variant="mono" color="muted">
                          {o.organizationId}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <StatusChip status={o.status} />
                      </TableCell>
                      <TableCell actions>
                        <Button
                          variant={inactive ? 'outlined' : 'text'}
                          color={inactive ? 'neutral' : 'danger'}
                          loading={pendingOrgId === o.organizationId}
                          onClick={() => {
                            clearErrors()
                            updateOrg.mutate({
                              organizationId: o.organizationId,
                              changes: { status: inactive ? 'ACTIVE' : 'INACTIVE' },
                            })
                          }}
                        >
                          {inactive ? 'Activate' : 'Deactivate'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Stack>

        <Stack component="section" spacing={3}>
          <SectionHeader title="Users" count={usersQuery.isSuccess ? users.length : undefined} />

          <TableContainer>
            <Table aria-label="Users">
              <TableHead>
                <TableRow>
                  <TableCell>Email</TableCell>
                  <TableCell hideBelow="sm">Name</TableCell>
                  <TableCell width={110}>Status</TableCell>
                  <TableCell width={110} aria-label="Actions" />
                </TableRow>
              </TableHead>
              <TableBody>
                {usersQuery.isPending && loadingRow}
                {usersQuery.isSuccess && users.length === 0 && <TableEmpty colSpan={4}>No users yet</TableEmpty>}
                {users.map((u) => {
                  const disabled = u.status === 'DISABLED'
                  const fullName = [u.givenName, u.familyName].filter(Boolean).join(' ')
                  return (
                    <TableRow key={u.userId}>
                      <TableCell title={u.email}>
                        <Link className={styles.orgLink} to={`/platform/users/${u.userId}`}>
                          <PersonLabel name={u.email ?? ''} src={u.avatarUrl}>
                            <Typography weight="medium" component="span">
                              {u.email}
                            </Typography>
                          </PersonLabel>
                        </Link>
                      </TableCell>
                      <TableCell hideBelow="sm">
                        {fullName || (
                          <Typography color="muted" component="span">
                            —
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusChip status={u.status} />
                      </TableCell>
                      <TableCell actions>
                        <Button
                          variant={disabled ? 'outlined' : 'text'}
                          color={disabled ? 'neutral' : 'danger'}
                          loading={pendingUserId === u.userId}
                          onClick={() => {
                            clearErrors()
                            updateUser.mutate({
                              userId: u.userId,
                              changes: { status: disabled ? 'ACTIVE' : 'DISABLED' },
                            })
                          }}
                        >
                          {disabled ? 'Enable' : 'Disable'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Stack>

        <PlatformAlertsSection />
      </Stack>
    </AppShell>
  )
}
