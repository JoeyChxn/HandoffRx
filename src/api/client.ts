import { getIdToken } from '../auth/cognito'
import { env } from '../env'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const token = await getIdToken()
  if (!token) throw new ApiError(401, 'Not signed in')

  const response = await fetch(`${env.apiUrl}${path}`, {
    headers: { Authorization: token },
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new ApiError(response.status, body.message ?? response.statusText)
  return body as T
}
