import { Link, useParams } from 'react-router-dom'
import { usePlatformUser, useUpdateUser } from '../api/queries'
import { AppShell } from '../components/AppShell'
import {
  Alert,
  Button,
  Chip,
  CircularProgress,
  DescriptionList,
  Paper,
  Stack,
  Typography,
} from '../design-system'
import styles from './PlatformOrganizationDetail.module.css'

const formatDate = (iso?: string) => (iso ? new Date(iso).toLocaleString() : '—')
const titleCase = (value?: string) => (value ? value[0] + value.slice(1).toLowerCase() : 'Unknown')

export default function PlatformUserDetail() {
  const { userId = '' } = useParams()
  const userQuery = usePlatformUser(userId)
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
                      color={user.status === 'ACTIVE' ? 'success' : 'default'}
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
      </Stack>
    </AppShell>
  )
}
