import { useState, type SubmitEvent } from 'react'
import { useSendAlert, useSentAlerts } from '../api/queries'
import type { AlertSeverity } from '../api/types'
import {
  Alert,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Select,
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
import styles from './PlatformAdmin.module.css'

const severityOptions = [
  { value: 'info', label: 'Info' },
  { value: 'warning', label: 'Needs attention' },
  { value: 'danger', label: 'Urgent' },
]

const severityColor = { info: 'default', warning: 'warning', danger: 'danger' } as const

/** Broadcast an alert to every staff user in every organization, and review what was sent. */
export function PlatformAlertsSection() {
  const sentQuery = useSentAlerts()
  const send = useSendAlert()
  const [form, setForm] = useState({ title: '', body: '', severity: 'info' as AlertSeverity })

  const sent = sentQuery.data ?? []

  function onSubmit(e: SubmitEvent) {
    e.preventDefault()
    send.mutate(form, { onSuccess: () => setForm({ title: '', body: '', severity: 'info' }) })
  }

  return (
    <Stack component="section" spacing={3}>
      <Stack direction="row" spacing={2} alignItems="center">
        <Typography variant="h2">Alerts</Typography>
        {sentQuery.isSuccess && <Chip variant="soft" label={sent.length} />}
      </Stack>
      <Typography color="muted">
        An alert goes to every staff user in every organization and appears in their inbox.
      </Typography>

      <Paper padding="sm">
        <form onSubmit={onSubmit}>
          <Stack spacing={2}>
            <div className={styles.createForm}>
              <TextField
                aria-label="Alert title"
                placeholder="Title"
                maxLength={120}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
              <Select
                aria-label="Severity"
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value as AlertSeverity })}
                options={severityOptions}
              />
              <Button type="submit" variant="contained" color="primary" size="medium" loading={send.isPending}>
                Send to all staff
              </Button>
            </div>
            <TextField
              aria-label="Alert message"
              placeholder="Message"
              maxLength={2000}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              required
            />
            {send.isError && <Alert severity="error">{send.error.message}</Alert>}
            {send.isSuccess && <Alert severity="success">Alert sent.</Alert>}
          </Stack>
        </form>
      </Paper>

      <TableContainer>
        <Table aria-label="Sent alerts">
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell hideBelow="sm">Message</TableCell>
              <TableCell width={140}>Severity</TableCell>
              <TableCell width={170} hideBelow="sm">
                Sent
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sentQuery.isPending && (
              <TableEmpty colSpan={4}>
                <CircularProgress />
              </TableEmpty>
            )}
            {sentQuery.isError && <TableEmpty colSpan={4}>{sentQuery.error.message}</TableEmpty>}
            {sentQuery.isSuccess && sent.length === 0 && (
              <TableEmpty colSpan={4}>No alerts sent yet</TableEmpty>
            )}
            {sent.map((a) => (
              <TableRow key={a.alertId}>
                <TableCell>
                  <Typography weight="medium" component="span">
                    {a.title}
                  </Typography>
                </TableCell>
                <TableCell hideBelow="sm">{a.body}</TableCell>
                <TableCell>
                  <Chip
                    variant="soft"
                    color={severityColor[a.severity]}
                    label={severityOptions.find((o) => o.value === a.severity)?.label ?? a.severity}
                  />
                </TableCell>
                <TableCell hideBelow="sm">{new Date(a.createdAt).toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  )
}
