import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import * as cognito from './cognito'
import { AuthContext, type AuthContextValue } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<AuthContextValue['status']>('loading')

  useEffect(() => {
    cognito.getIdToken().then((token) => setStatus(token ? 'signedIn' : 'signedOut'))
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      async signIn(email, password) {
        const result = await cognito.signIn(email, password)
        if (result.status === 'signedIn') setStatus('signedIn')
        return result
      },
      async completeNewPassword(newPassword) {
        await cognito.completeNewPassword(newPassword)
        setStatus('signedIn')
      },
      signOut() {
        cognito.signOut()
        // Drop every cached response so the next user never sees this user's data.
        queryClient.clear()
        setStatus('signedOut')
      },
    }),
    [status, queryClient],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
