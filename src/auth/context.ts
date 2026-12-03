import { createContext } from 'react'
import type { SignInResult } from './cognito'

export interface AuthContextValue {
  status: 'loading' | 'signedIn' | 'signedOut'
  /** True after signing in with a temporary password, until a permanent one is set. */
  passwordChallengePending: boolean
  signIn(email: string, password: string): Promise<SignInResult>
  completeNewPassword(newPassword: string): Promise<void>
  cancelNewPassword(): void
  requestPasswordReset(email: string): Promise<void>
  confirmPasswordReset(email: string, code: string, newPassword: string): Promise<void>
  signOut(): void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
