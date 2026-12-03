import { useState, type SubmitEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { isValidNewPassword } from '../auth/passwordPolicy'
import { Logo } from '../components/Logo'
import { NewPasswordFields } from '../components/NewPasswordFields'
import { Alert, Button, Stack, Typography } from '../design-system'
import styles from './Login.module.css'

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

  const canSubmit = isValidNewPassword(password, confirm)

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
          <NewPasswordFields
            autoFocus
            password={password}
            confirm={confirm}
            onPasswordChange={setPassword}
            onConfirmChange={setConfirm}
          />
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
