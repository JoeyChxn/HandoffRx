import { useState, type SubmitEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { Logo } from '../components/Logo'
import { Alert, Button, Stack, TextField, Typography } from '../design-system'
import styles from './Login.module.css'

// Mirrors the staff user pool's password policy (auth-stack.ts).
const rules = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p: string) => /\d/.test(p) },
  { label: 'One symbol', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
]

/**
 * Shown after signing in with a temporary password (an invited account's first
 * login). Sign-in only reaches this screen with a pending challenge; a reload or
 * direct visit has none, so it sends the user back to log in.
 */
export default function SetPassword() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  if (!auth.passwordChallengePending) return <Navigate to="/login" replace />

  const meetsRules = rules.every((r) => r.test(password))
  const matches = password === confirm
  const canSubmit = meetsRules && matches && confirm !== ''

  const onSubmit = async (e: SubmitEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    setBusy(true)
    setError(undefined)
    try {
      // On success the app is signed in and the route guard moves us to the dashboard.
      await auth.completeNewPassword(password)
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  const backToLogin = () => {
    auth.cancelNewPassword()
    navigate('/login')
  }

  return (
    <div className={styles.screen}>
      <Stack spacing={4} className={styles.card}>
        <Logo className={styles.logo} />

        <Stack spacing={2}>
          <Typography variant="h1" align="center">
            Choose a new password
          </Typography>
          <Typography color="secondary" align="center">
            You signed in with a temporary password. Set a permanent one to continue.
          </Typography>
        </Stack>

        <Stack component="form" spacing={3} onSubmit={onSubmit}>
          <TextField
            size="large"
            type="password"
            aria-label="New password"
            placeholder="New password"
            autoComplete="new-password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <TextField
            size="large"
            type="password"
            aria-label="Confirm new password"
            placeholder="Confirm new password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />

          <Stack component="ul" spacing={1} aria-label="Password requirements" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            {rules.map((r) => (
              <li key={r.label}>
                <Typography color={r.test(password) ? 'primary' : 'muted'} component="span">
                  {r.test(password) ? '✓' : '○'} {r.label}
                </Typography>
              </li>
            ))}
          </Stack>

          {confirm !== '' && !matches && <Alert severity="error">Passwords don’t match.</Alert>}
          {error && <Alert severity="error">{error}</Alert>}

          <Button type="submit" variant="contained" color="primary" size="large" fullWidth loading={busy} disabled={!canSubmit}>
            Set password
          </Button>
          <Button type="button" variant="text" color="neutral" fullWidth onClick={backToLogin}>
            Back to log in
          </Button>
        </Stack>
      </Stack>
    </div>
  )
}
