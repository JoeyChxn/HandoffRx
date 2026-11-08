import { createContext } from 'react'
import type { SignInResult } from './cognito'

export interface AuthContextValue {
  status: 'loading' | 'signedIn' | 'signedOut'
  signIn(email: string, password: string): Promise<SignInResult>
  completeNewPassword(newPassword: string): Promise<void>
  signOut(): void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
