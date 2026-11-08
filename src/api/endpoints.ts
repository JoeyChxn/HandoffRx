import { apiGet, apiRequest } from './client'
import type {
  CreateOrganizationInput,
  Organization,
  OrganizationDetails,
  PlatformLocationDetails,
  PlatformOrganization,
  PlatformUser,
  UserOrganization,
  UserProfile,
} from './types'

export const getProfile = () => apiGet<UserProfile>('/staff/me')

export const getOrganizations = () =>
  apiGet<{ organizations: Organization[] }>('/staff/me/organizations').then((r) => r.organizations)

// Platform admin. The server rejects non-admins with 403.
export const getPlatformOrganizations = () =>
  apiGet<{ organizations: PlatformOrganization[] }>('/platform/organizations').then(
    (r) => r.organizations,
  )

export const createPlatformOrganization = (input: CreateOrganizationInput) =>
  apiRequest('/platform/organizations', { method: 'POST', body: input })

export const updatePlatformOrganization = (
  organizationId: string,
  changes: { name?: string; status?: 'ACTIVE' | 'INACTIVE' },
) => apiRequest(`/platform/organizations/${organizationId}`, { method: 'PATCH', body: changes })

export const getPlatformUsers = () =>
  apiGet<{ users: PlatformUser[] }>('/platform/users').then((r) => r.users)

export const updatePlatformUser = (userId: string, changes: { status: 'ACTIVE' | 'DISABLED' }) =>
  apiRequest(`/platform/users/${userId}`, { method: 'PATCH', body: changes })

export const getPlatformOrganization = (organizationId: string) =>
  apiGet<{ organization: PlatformOrganization }>(
    `/platform/organizations/${organizationId}`,
  ).then((r) => r.organization)

// Staff and locations for any organization, via the platform-admin route
// (no membership needed; the server rejects non-admins with 403).
export const getPlatformOrganizationDetails = (organizationId: string) =>
  apiGet<OrganizationDetails>(`/platform/organizations/${organizationId}/details`)

export const getPlatformUser = (userId: string) =>
  apiGet<{ user: PlatformUser }>(`/platform/users/${userId}`).then((r) => r.user)

export const getPlatformUserOrganizations = (userId: string) =>
  apiGet<{ organizations: UserOrganization[] }>(`/platform/users/${userId}/organizations`).then(
    (r) => r.organizations,
  )

export const getPlatformLocation = (organizationId: string, locationId: string) =>
  apiGet<PlatformLocationDetails>(
    `/platform/organizations/${organizationId}/locations/${locationId}`,
  )
