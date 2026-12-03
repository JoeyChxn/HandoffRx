import { passwordRules } from '../auth/passwordPolicy'
import { Alert, Stack, TextField, Typography } from '../design-system'

/** New password + confirmation with a live requirements checklist. */
export function NewPasswordFields({
  password,
  confirm,
  onPasswordChange,
  onConfirmChange,
  autoFocus,
}: {
  password: string
  confirm: string
  onPasswordChange(value: string): void
  onConfirmChange(value: string): void
  autoFocus?: boolean
}) {
  return (
    <>
      <TextField
        size="large"
        type="password"
        aria-label="New password"
        placeholder="New password"
        autoComplete="new-password"
        autoFocus={autoFocus}
        value={password}
        onChange={(e) => onPasswordChange(e.target.value)}
        required
      />
      <TextField
        size="large"
        type="password"
        aria-label="Confirm new password"
        placeholder="Confirm new password"
        autoComplete="new-password"
        value={confirm}
        onChange={(e) => onConfirmChange(e.target.value)}
        required
      />

      <Stack component="ul" spacing={1} aria-label="Password requirements" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {passwordRules.map((r) => (
          <li key={r.label}>
            <Typography color={r.test(password) ? 'primary' : 'muted'} component="span">
              {r.test(password) ? '✓' : '○'} {r.label}
            </Typography>
          </li>
        ))}
      </Stack>

      {confirm !== '' && password !== confirm && <Alert severity="error">Passwords don’t match.</Alert>}
    </>
  )
}
