import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { friendlyAuthError, isValidNewPassword } from '../auth/passwordPolicy'
import { useAuth } from '../auth/useAuth'
import { Logo } from '../components/Logo'
import { NewPasswordFields } from '../components/NewPasswordFields'
import { Alert, Button, Stack, TextField, Typography } from '../design-system'
import styles from './Login.module.css'

/**
 * Password reset in two steps: enter your email to get a code, then enter the
 * code with a new password. Unknown emails get the same "code sent" screen, so
 * the form doesn't reveal which accounts exist.
 */
export default function ForgotPassword() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [step, setStep] = useState<'email' | 'reset'>('email')
  const [error, setError] = useState<string>()
  const [notice, setNotice] = useState<string>()
  const [busy, setBusy] = useState(false)

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(undefined)
    setNotice(undefined)
    try {
      await action()
    } catch (e) {
      setError(friendlyAuthError(e))
    } finally {
      setBusy(false)
    }
  }

  /** Sends (or re-sends) the code. An unknown account looks like success. */
  async function sendCode() {
    try {
      await auth.requestPasswordReset(email.trim())
    } catch (e) {
      const name = (e as { name?: string }).name
      if (name === 'UserNotFoundException') return
      if (name === 'InvalidParameterException' || name === 'NotAuthorizedException') {
        throw new Error(
          "We couldn't send a reset code to this account. If you were just invited, sign in with the temporary password from your invitation email first.",
          { cause: e },
        )
      }
      throw e
    }
  }

  const onEmail = (e: SubmitEvent) => {
    e.preventDefault()
    return run(async () => {
      await sendCode()
      setStep('reset')
    })
  }

  const onReset = (e: SubmitEvent) => {
    e.preventDefault()
    if (!isValidNewPassword(password, confirm)) return
    return run(async () => {
      await auth.confirmPasswordReset(email.trim(), code.trim(), password)
      navigate('/login', {
        replace: true,
        state: { notice: 'Your password was updated. Log in with your new password.' },
      })
    })
  }

  const resend = () =>
    run(async () => {
      await sendCode()
      setNotice('If an account exists for that email, a new code is on its way.')
    })

  return (
    <div className={styles.screen}>
      <Stack spacing={4} className={styles.card}>
        <Logo className={styles.logo} />

        {step === 'email' ? (
          <>
            <Stack spacing={2}>
              <Typography variant="h1" align="center">
                Reset your password
              </Typography>
              <Typography color="secondary" align="center">
                Enter your email and we’ll send you a code to choose a new password.
              </Typography>
            </Stack>
            <Stack component="form" spacing={3} onSubmit={onEmail}>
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
              {error && <Alert severity="error">{error}</Alert>}
              <Button type="submit" variant="contained" color="primary" size="large" fullWidth loading={busy}>
                Send code
              </Button>
              <Typography color="secondary" align="center">
                <Link to="/login">Back to log in</Link>
              </Typography>
            </Stack>
          </>
        ) : (
          <>
            <Stack spacing={2}>
              <Typography variant="h1" align="center">
                Check your email
              </Typography>
              <Typography color="secondary" align="center">
                If an account exists for {email.trim()}, we sent a code. Enter it with a new password.
              </Typography>
            </Stack>
            <Stack component="form" spacing={3} onSubmit={onReset}>
              <TextField
                size="large"
                inputMode="numeric"
                aria-label="Verification code"
                placeholder="Verification code"
                autoComplete="one-time-code"
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
              <NewPasswordFields
                password={password}
                confirm={confirm}
                onPasswordChange={setPassword}
                onConfirmChange={setConfirm}
              />
              {notice && <Alert severity="success">{notice}</Alert>}
              {error && <Alert severity="error">{error}</Alert>}
              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                fullWidth
                loading={busy}
                disabled={!code.trim() || !isValidNewPassword(password, confirm)}
              >
                Reset password
              </Button>
              <Button type="button" variant="text" color="neutral" fullWidth disabled={busy} onClick={resend}>
                Send a new code
              </Button>
              <Typography color="secondary" align="center">
                <Link to="/login">Back to log in</Link>
              </Typography>
            </Stack>
          </>
        )}
      </Stack>
    </div>
  )
}
