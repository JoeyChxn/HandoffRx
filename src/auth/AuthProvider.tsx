import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import * as cognito from './cognito'
import { DEFAULT_LOCATION_APPLIED_KEY } from '../workspace/defaultLocation'
import { AuthContext, type AuthContextValue } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [passwordChallengePending, setPasswordChallengePending] = useState(false)
  const [status, setStatus] = useState<AuthContextValue['status']>('loading')

  useEffect(() => {
    cognito.getIdToken().then((token) => setStatus(token ? 'signedIn' : 'signedOut'))
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      passwordChallengePending,
      async signIn(email, password) {
        const result = await cognito.signIn(email, password)
        if (result.status === 'signedIn') setStatus('signedIn')
        else setPasswordChallengePending(true)
        return result
      },
      async completeNewPassword(newPassword) {
        await cognito.completeNewPassword(newPassword)
        setPasswordChallengePending(false)
        setStatus('signedIn')
      },
      requestPasswordReset: cognito.requestPasswordReset,
      confirmPasswordReset: cognito.confirmPasswordReset,
      cancelNewPassword() {
        cognito.cancelNewPasswordChallenge()
        setPasswordChallengePending(false)
      },
      signOut() {
        cognito.signOut()
        try {
          sessionStorage.removeItem(DEFAULT_LOCATION_APPLIED_KEY)
        } catch {
          // Nothing to clear.
        }
        // Drop every cached response so the next user never sees this user's data.
        queryClient.clear()
        setStatus('signedOut')
      },
    }),
    [status, passwordChallengePending, queryClient],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
