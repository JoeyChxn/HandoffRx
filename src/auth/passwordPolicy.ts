// Mirrors the staff user pool's password policy (auth-stack.ts).
export const passwordRules = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p: string) => /\d/.test(p) },
  { label: 'One symbol', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
]

/** True when the password meets every rule and the confirmation matches. */
export function isValidNewPassword(password: string, confirm: string) {
  return passwordRules.every((r) => r.test(password)) && password === confirm && confirm !== ''
}

/** Turns a Cognito error into something a person can act on. */
export function friendlyAuthError(error: unknown): string {
  const { name, message } = error as { name?: string; message?: string }
  switch (name) {
    case 'CodeMismatchException':
      return 'That code is incorrect. Check the email and try again.'
    case 'ExpiredCodeException':
      return 'That code has expired. Request a new one.'
    case 'LimitExceededException':
    case 'TooManyRequestsException':
    case 'TooManyFailedAttemptsException':
      return 'Too many attempts. Wait a few minutes and try again.'
    default:
      return message || 'Something went wrong. Try again.'
  }
}
