import { useState, type SubmitEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { Logo } from '../components/Logo'
import { Alert, Button, Stack, TextField, Typography } from '../design-system'
import styles from './Login.module.css'

export default function Login() {
  const auth = useAuth()
  const navigate = useNavigate()
  // Set by the password reset flow after a successful reset.
  const notice = (useLocation().state as { notice?: string } | null)?.notice
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
      if (result.status === 'newPasswordRequired') navigate('/set-password')
    })
  }

  return (
    <div className={styles.screen}>
      <Stack spacing={4} className={styles.card}>
        <Logo className={styles.logo} />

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
              {notice && !error && <Alert severity="success">{notice}</Alert>}
              {error && <Alert severity="error">{error}</Alert>}
              <Button type="submit" variant="contained" color="primary" size="large" fullWidth loading={busy}>
                Continue with email
              </Button>
              <Typography color="secondary" align="center">
                <Link to="/forgot-password">Forgot password?</Link>
              </Typography>
            </Stack>
        </>
      </Stack>
    </div>
  )
}
