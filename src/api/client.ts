import { getIdToken } from '../auth/cognito'
import { env } from '../env'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function apiRequest<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const token = await getIdToken()
  if (!token) throw new ApiError(401, 'Not signed in')

  const response = await fetch(`${env.apiUrl}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      Authorization: token,
      ...(options.body !== undefined && { 'Content-Type': 'application/json' }),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new ApiError(response.status, body.message ?? response.statusText)
  return body as T
}

export const apiGet = <T>(path: string) => apiRequest<T>(path)
