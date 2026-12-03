import {
  AuthenticationDetails,
  CognitoUser,
  CognitoUserPool,
} from 'amazon-cognito-identity-js'
import { env } from '../env'

const pool = new CognitoUserPool({
  UserPoolId: env.userPoolId,
  ClientId: env.userPoolClientId,
})

export type SignInResult = { status: 'signedIn' } | { status: 'newPasswordRequired' }

// Held between the sign-in call and the new-password challenge response.
let challengeUser: CognitoUser | null = null

const userFor = (email: string) => new CognitoUser({ Username: email, Pool: pool })

export function signIn(email: string, password: string): Promise<SignInResult> {
  const user = userFor(email)
  return new Promise((resolve, reject) => {
    user.authenticateUser(new AuthenticationDetails({ Username: email, Password: password }), {
      onSuccess: () => resolve({ status: 'signedIn' }),
      onFailure: reject,
      newPasswordRequired: () => {
        challengeUser = user
        resolve({ status: 'newPasswordRequired' })
      },
    })
  })
}

/** Abandons a pending temporary-password challenge (e.g. the user went back to log in). */
export function cancelNewPasswordChallenge(): void {
  challengeUser = null
}

/** Completes the invited-user challenge (admin-created accounts have temporary passwords). */
export function completeNewPassword(newPassword: string): Promise<void> {
  const user = challengeUser
  if (!user) return Promise.reject(new Error('No pending password challenge'))
  return new Promise((resolve, reject) => {
    user.completeNewPasswordChallenge(newPassword, {}, {
      onSuccess: () => {
        challengeUser = null
        resolve()
      },
      onFailure: reject,
    })
  })
}

/** Emails a password reset code. Resolves once Cognito has sent it. */
export function requestPasswordReset(email: string): Promise<void> {
  return new Promise((resolve, reject) => {
    userFor(email).forgotPassword({
      onSuccess: () => resolve(),
      onFailure: reject,
      inputVerificationCode: () => resolve(),
    })
  })
}

/** Sets a new password using the emailed code. */
export function confirmPasswordReset(
  email: string,
  code: string,
  newPassword: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    userFor(email).confirmPassword(code, newPassword, {
      onSuccess: () => resolve(),
      onFailure: reject,
    })
  })
}

/** Returns a valid ID token (refreshing if needed), or null when signed out. */
export function getIdToken(): Promise<string | null> {
  const user = pool.getCurrentUser()
  if (!user) return Promise.resolve(null)
  return new Promise((resolve) => {
    user.getSession((err: Error | null, session: { getIdToken(): { getJwtToken(): string } } | null) =>
      resolve(err || !session ? null : session.getIdToken().getJwtToken()),
    )
  })
}

export function signOut(): void {
  pool.getCurrentUser()?.signOut()
}
