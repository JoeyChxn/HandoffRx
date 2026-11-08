import { apiGet } from './client'
import type { Organization, UserProfile } from './types'

export const getProfile = () => apiGet<UserProfile>('/staff/me')

export const getOrganizations = () =>
  apiGet<{ organizations: Organization[] }>('/staff/me/organizations').then((r) => r.organizations)
