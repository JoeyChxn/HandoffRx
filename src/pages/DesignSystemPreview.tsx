import type { ReactNode } from 'react'
import {
  Alert,
  Avatar,
  Button,
  Chip,
  CircularProgress,
  DescriptionList,
  EmptyState,
  Icon,
  IconButton,
  icons,
  type IconName,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '../design-system'

/** Dev-only catalogue of every design-system component. Route: /design-system */

/** A non-square test image, so Avatar cropping can be checked without a real photo. */
function samplePhoto(width: number, height: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#f2c94c"/><stop offset="1" stop-color="#4cb782"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="50%" cy="38%" r="${Math.min(width, height) / 4}" fill="#23252a"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack component="section" spacing={3}>
      <Typography variant="h2">{title}</Typography>
      <Paper>{children}</Paper>
    </Stack>
  )
}

export default function DesignSystemPreview() {
  return (
    <div style={{ minHeight: '100%', background: 'var(--bg-base)', padding: '32px 16px' }}>
      <Stack spacing={8} style={{ maxWidth: 880, margin: '0 auto' }}>
        <Stack spacing={1}>
          <Typography variant="h1">Design system</Typography>
          <Typography color="secondary">
            Linear look, MUI-style props. Source: <code>src/design-system/</code>
          </Typography>
        </Stack>

        <Section title="Typography">
          <Stack spacing={2}>
            <Typography variant="h1">h1 — Page title</Typography>
            <Typography variant="h2">h2 — Section title</Typography>
            <Typography variant="h3">h3 — Panel title</Typography>
            <Typography>body — The quick brown fox jumps over the lazy dog.</Typography>
            <Typography variant="caption" color="secondary">caption / secondary</Typography>
            <Typography variant="overline" color="muted">overline / muted</Typography>
            <Typography variant="mono" color="muted">mono — org_01HXYZ8K2M</Typography>
          </Stack>
        </Section>

        <Section title="Button">
          <Stack spacing={4}>
            {(['contained', 'outlined', 'text'] as const).map((variant) => (
              <Stack key={variant} direction="row" spacing={2} alignItems="center" wrap>
                <Typography variant="caption" color="muted" style={{ width: 72 }}>
                  {variant}
                </Typography>
                <Button variant={variant} color="primary">Primary</Button>
                <Button variant={variant} color="neutral">Neutral</Button>
                <Button variant={variant} color="danger">Danger</Button>
                <Button variant={variant} color="primary" disabled>Disabled</Button>
                <Button variant={variant} color="neutral" loading>Loading</Button>
              </Stack>
            ))}
            <Stack direction="row" spacing={2} alignItems="center" wrap>
              <Typography variant="caption" color="muted" style={{ width: 72 }}>sizes</Typography>
              <Button variant="contained" color="primary" size="small">Small</Button>
              <Button variant="contained" color="primary" size="medium">Medium</Button>
              <Button variant="contained" color="primary" size="large">Large</Button>
            </Stack>
          </Stack>
        </Section>

        <Section title="TextField & Select">
          <Stack spacing={3} style={{ maxWidth: 360 }}>
            <TextField label="Label" placeholder="Placeholder" />
            <TextField label="With helper" helperText="We'll never share this." />
            <TextField label="Error" error helperText="This field is required." defaultValue="bad" />
            <TextField size="large" placeholder="Large (auth screens)" />
            <TextField label="Disabled" disabled defaultValue="Read only" />
            <Select
              label="Select (outlined)"
              options={[
                { value: 'a', label: 'Downtown' },
                { value: 'b', label: 'Uptown' },
              ]}
            />
            <Select
              variant="standard"
              size="small"
              aria-label="Standard select"
              options={[{ value: 'a', label: 'Select (standard) — sidebar switcher' }]}
            />
          </Stack>
        </Section>

        <Section title="Icon & IconButton">
          <Stack spacing={4}>
            <Stack direction="row" spacing={4} wrap>
              {(Object.keys(icons) as IconName[]).map((name) => (
                <Stack key={name} spacing={1} alignItems="center" style={{ width: 72 }}>
                  <Icon name={name} size={20} />
                  <Typography variant="caption" color="muted">{name}</Typography>
                </Stack>
              ))}
            </Stack>
            <Stack direction="row" spacing={2} alignItems="center">
              <IconButton icon="compose" label="New message" />
              <IconButton icon="filter" label="Filter (pressed)" color="primary" pressed />
              <IconButton icon="markAllRead" label="Disabled" disabled />
              <IconButton icon="markAllRead" label="Loading" loading />
              <IconButton icon="close" label="Danger hover" color="danger" />
              <IconButton icon="inbox" label="Medium" size="medium" />
            </Stack>
          </Stack>
        </Section>

        <Section title="Alert">
          <Stack spacing={2}>
            <Alert severity="error" action={<Button size="small">Retry</Button>}>
              Couldn't load organizations.
            </Alert>
            <Alert severity="warning">Location has no pharmacist on shift.</Alert>
            <Alert severity="success">Organization created.</Alert>
            <Alert severity="info">Handoffs sync every 30 seconds.</Alert>
          </Stack>
        </Section>

        <Section title="Chip, Avatar, CircularProgress">
          <Stack spacing={3}>
            <Stack direction="row" spacing={2} alignItems="center" wrap>
              <Chip label="admin" />
              <Chip label="primary" color="primary" />
              <Chip variant="soft" label={12} />
              <Chip variant="soft" color="success" label="Synced" />
              <Chip variant="soft" color="danger" label="Overdue" />
              <Chip variant="soft" color="warning" label="Pending" />
            </Stack>
            <Stack direction="row" spacing={4} alignItems="center" wrap>
              <Chip variant="dot" color="success" label="Active" />
              <Chip variant="dot" label="Inactive" />
              <Chip variant="dot" color="warning" label="Pending" />
              <Chip variant="dot" color="danger" label="Failed" />
            </Stack>
            <Stack direction="row" spacing={3} alignItems="center">
              <Avatar name="Joey Chan" />
              <Avatar name="sam@example.com" size={28} />
              <Avatar name="Pat Lee" size={36} />
              {/* Portrait (tall) and landscape photos must still crop to a circle. */}
              <Avatar name="Tall Photo" size={40} src={samplePhoto(120, 200)} />
              <Avatar name="Wide Photo" size={40} src={samplePhoto(240, 120)} />
              <Avatar name="Broken Link" size={40} src="/does-not-exist.png" />
              {/* variant="rounded" is for organizations. */}
              <Avatar variant="rounded" name="Rexall Group" size={40} />
              <Avatar variant="rounded" name="Logo Photo" size={40} src={samplePhoto(240, 120)} />
              <CircularProgress />
              <CircularProgress size={28} />
            </Stack>
          </Stack>
        </Section>

        <Section title="DescriptionList">
          <DescriptionList
            items={[
              { label: 'Organization', value: 'Rexall Group' },
              { label: 'Role', value: <Chip label="admin" /> },
              { label: 'Location', value: 'Downtown, Toronto' },
            ]}
          />
        </Section>

        <Section title="Table">
          <TableContainer>
            <Table aria-label="Example">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell hideBelow="sm">ID</TableCell>
                  <TableCell width={110}>Status</TableCell>
                  <TableCell width={110} aria-label="Actions" />
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <Typography weight="medium" component="span">Rexall Group</Typography>
                  </TableCell>
                  <TableCell hideBelow="sm">
                    <Typography variant="mono" color="muted">org_01HXYZ8K2M</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip variant="dot" color="success" label="Active" />
                  </TableCell>
                  <TableCell actions>
                    <Button variant="text" color="danger">Deactivate</Button>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <Typography weight="medium" component="span">Main St Pharmacy</Typography>
                  </TableCell>
                  <TableCell hideBelow="sm">
                    <Typography variant="mono" color="muted">org_01HXYZ9P4Q</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip variant="dot" label="Inactive" />
                  </TableCell>
                  <TableCell actions>
                    <Button>Activate</Button>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Section>

        <Section title="EmptyState">
          <EmptyState
            title="No handoffs yet"
            description="Handoffs created at this location will show up here."
            action={<Button variant="contained" color="primary">New handoff</Button>}
          />
        </Section>
      </Stack>
    </div>
  )
}
