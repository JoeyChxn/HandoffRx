import { useState, type SubmitEvent } from 'react'
import { useInviteStaff, useOrganizationDetails } from '../api/queries'
import { AppShell } from '../components/AppShell'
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
import { useWorkspace } from '../workspace/useWorkspace'
import styles from './OrganizationAdmin.module.css'

const titleCase = (value?: string) => (value ? value[0] + value.slice(1).toLowerCase() : 'Unknown')

function StatusChip({ status }: { status?: string }) {
  return (
    <Chip variant="dot" color={status === 'ACTIVE' ? 'success' : 'default'} label={titleCase(status)} />
  )
}

function InviteStaffForm({
  organizationId,
  locations,
}: {
  organizationId: string
  locations: { locationId: string; name?: string }[]
}) {
  const invite = useInviteStaff(organizationId)
  const [email, setEmail] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [invitedEmail, setInvitedEmail] = useState<string>()

  function toggle(locationId: string) {
    const next = new Set(selected)
    if (next.has(locationId)) next.delete(locationId)
    else next.add(locationId)
    setSelected(next)
  }

  function onSubmit(e: SubmitEvent) {
    e.preventDefault()
    invite.mutate(
      { email: email.trim(), locationIds: [...selected] },
      {
        onSuccess: () => {
          setInvitedEmail(email.trim())
          setEmail('')
          setSelected(new Set())
        },
      },
    )
  }

  if (locations.length === 0) {
    return <Alert severity="info">Add a location before inviting staff: new staff must be assigned to at least one.</Alert>
  }

  return (
    <form className={styles.inviteForm} onSubmit={onSubmit}>
      <div className={styles.inviteRow}>
        <TextField
          type="email"
          aria-label="Staff email"
          placeholder="Email address"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            setInvitedEmail(undefined)
          }}
          required
        />
        <Button
          type="submit"
          variant="contained"
          color="primary"
          size="medium"
          loading={invite.isPending}
          disabled={selected.size === 0}
        >
          Invite staff
        </Button>
      </div>

      <fieldset className={styles.locations}>
        <legend>
          <Typography color="muted">Assign to locations</Typography>
        </legend>
        {locations.map((l) => (
          <label key={l.locationId} className={styles.location}>
            <input
              type="checkbox"
              checked={selected.has(l.locationId)}
              onChange={() => toggle(l.locationId)}
            />
            {l.name ?? l.locationId}
          </label>
        ))}
      </fieldset>

      {invite.isError && <Alert severity="error">{invite.error.message}</Alert>}
      {invitedEmail && (
        <Alert severity="success">
          Invited {invitedEmail}. New accounts are emailed a temporary password.
        </Alert>
      )}
    </form>
  )
}

/** Staff and locations of the currently selected organization, for its admins. */
export default function OrganizationAdmin() {
  const ws = useWorkspace()
  const organization = ws.organization
  const query = useOrganizationDetails(organization?.organizationId)

  const details = query.data
  const staff = details?.users ?? []
  const locations = details?.locations ?? []
  // INACTIVE locations can't receive new assignments.
  const assignable = locations.filter((l) => l.status !== 'INACTIVE')
  const locationName = (id: string) => locations.find((l) => l.locationId === id)?.name ?? id

  return (
    <AppShell title={organization?.name ?? 'Organization'}>
      <Stack spacing={8} className={styles.page}>
        {query.isPending && <CircularProgress />}
        {query.isError && <Alert severity="error">{query.error.message}</Alert>}

        {details && organization && (
          <>
            <Stack component="section" spacing={3}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Typography variant="h2">Staff</Typography>
                <Chip variant="soft" label={staff.length} />
              </Stack>

              <Paper padding="sm">
                <InviteStaffForm organizationId={organization.organizationId} locations={assignable} />
              </Paper>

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
                    {staff.length === 0 && <TableEmpty colSpan={5}>No staff yet</TableEmpty>}
                    {staff.map((u) => (
                      <TableRow key={u.userId}>
                        <TableCell>
                          <PersonLabel name={u.email ?? ''} src={u.avatarUrl}>
                            <Typography weight="medium" component="span">
                              {u.email}
                            </Typography>
                          </PersonLabel>
                        </TableCell>
                        <TableCell hideBelow="sm">
                          {[u.givenName, u.familyName].filter(Boolean).join(' ') || '—'}
                        </TableCell>
                        <TableCell>{titleCase(u.role)}</TableCell>
                        <TableCell>
                          <StatusChip status={u.status} />
                        </TableCell>
                        <TableCell hideBelow="sm">
                          {u.role === 'ADMIN' && u.locationIds.length === 0
                            ? 'All'
                            : u.locationIds.map(locationName).join(', ') || '—'}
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
                <Chip variant="soft" label={locations.length} />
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
                    {locations.length === 0 && <TableEmpty colSpan={4}>No locations yet</TableEmpty>}
                    {locations.map((l) => (
                      <TableRow key={l.locationId}>
                        <TableCell>
                          <Typography weight="medium" component="span">
                            {l.name ?? l.locationId}
                          </Typography>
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
