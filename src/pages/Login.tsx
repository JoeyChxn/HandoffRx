import { useState, type SubmitEvent } from 'react'
import { useAuth } from '../auth/useAuth'
import { Logo } from '../components/Logo'
import { Alert, Button, Stack, TextField, Typography } from '../design-system'
import styles from './Login.module.css'

export default function Login() {
  const auth = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [needsNewPassword, setNeedsNewPassword] = useState(false)
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(undefined)
    try {
      await action()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const onSignIn = (e: SubmitEvent) => {
    e.preventDefault()
    return run(async () => {
      const result = await auth.signIn(email, password)
      if (result.status === 'newPasswordRequired') setNeedsNewPassword(true)
    })
  }

  const onNewPassword = (e: SubmitEvent) => {
    e.preventDefault()
    return run(() => auth.completeNewPassword(newPassword))
  }

  return (
    <div className={styles.screen}>
      <Stack spacing={4} className={styles.card}>
        <Logo className={styles.logo} />

        {needsNewPassword ? (
          <>
            <Stack spacing={2}>
              <Typography variant="h1" align="center">
                Set a new password
              </Typography>
              <Typography color="secondary" align="center">
                Your account was created with a temporary password. Choose a new one to continue.
              </Typography>
            </Stack>
            <Stack component="form" spacing={3} onSubmit={onNewPassword}>
              <TextField
                size="large"
                type="password"
                aria-label="New password"
                placeholder="New password"
                autoComplete="new-password"
                autoFocus
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              {error && <Alert severity="error">{error}</Alert>}
              <Button type="submit" variant="contained" color="primary" size="large" fullWidth loading={busy}>
                Set password
              </Button>
            </Stack>
          </>
        ) : (
          <>
            <Typography variant="h1" align="center">
              Log in to Pharmacy Handoff
            </Typography>
            <Stack component="form" spacing={3} onSubmit={onSignIn}>
              <TextField
                size="large"
                type="email"
                aria-label="Email"
                placeholder="Email address"
                autoComplete="username"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <TextField
                size="large"
                type="password"
                aria-label="Password"
                placeholder="Password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {error && <Alert severity="error">{error}</Alert>}
              <Button type="submit" variant="contained" color="primary" size="large" fullWidth loading={busy}>
                Continue with email
              </Button>
            </Stack>
          </>
        )}
      </Stack>
    </div>
  )
}
