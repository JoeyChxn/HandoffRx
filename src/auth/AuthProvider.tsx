import { useEffect, useMemo, useState, type ReactNode } from 'react'
import * as cognito from './cognito'
import { AuthContext, type AuthContextValue } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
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
        setStatus('signedOut')
      },
    }),
    [status],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
