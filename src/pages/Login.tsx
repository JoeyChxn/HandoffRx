import { useState, type SubmitEvent } from 'react'
import { useAuth } from '../auth/useAuth'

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

  if (needsNewPassword) {
    return (
      <form onSubmit={onNewPassword}>
        <h1>Set a new password</h1>
        <p>Your account was created with a temporary password. Choose a new one to continue.</p>
        <label>
          New password
          <input
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy}>Set password</button>
      </form>
    )
  }

  return (
    <form onSubmit={onSignIn}>
      <h1>Log in</h1>
      <label>
        Email
        <input
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>
      <label>
        Password
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>Log in</button>
    </form>
  )
}
