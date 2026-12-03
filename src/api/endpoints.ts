import { apiGet, apiRequest } from './client'
import type {
  Alert,
  Colleague,
  InviteStaffInput,
  Conversation,
  CreateConversationInput,
  Message,
  SendAlertInput,
  SentAlert,
  CreateOrganizationInput,
  Organization,
  OrganizationDetails,
  OrganizationSettings,
  OrganizationSettingsResponse,
  PlatformLocationDetails,
  PlatformOrganization,
  PlatformUser,
  UserOrganization,
  UpdateMyProfileInput,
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

// ---------- Alerts ----------

export const getAlerts = () => apiGet<{ alerts: Alert[] }>('/staff/me/alerts').then((r) => r.alerts)

export const setAlertRead = (alertId: string, read: boolean) =>
  apiRequest(`/staff/me/alerts/${alertId}/read`, { method: read ? 'POST' : 'DELETE' })

export const markAllAlertsRead = () => apiRequest('/staff/me/alerts/read-all', { method: 'POST' })

export const getSentAlerts = () =>
  apiGet<{ alerts: SentAlert[] }>('/platform/alerts').then((r) => r.alerts)

export const sendAlert = (input: SendAlertInput) =>
  apiRequest('/platform/alerts', { method: 'POST', body: input })

// ---------- Conversations ----------

export const getConversations = () =>
  apiGet<{ conversations: Conversation[] }>('/staff/me/conversations').then((r) => r.conversations)

export const getColleagues = (organizationId: string) =>
  apiGet<{ colleagues: Colleague[] }>(`/organizations/${organizationId}/colleagues`).then(
    (r) => r.colleagues,
  )

export const createConversation = (input: CreateConversationInput) =>
  apiRequest<{ conversation: { conversationId: string } }>('/staff/me/conversations', {
    method: 'POST',
    body: input,
  })

export const getMessages = (conversationId: string) =>
  apiGet<{ messages: Message[] }>(`/staff/me/conversations/${conversationId}/messages`).then(
    (r) => r.messages,
  )

export const sendMessage = (conversationId: string, body: string) =>
  apiRequest(`/staff/me/conversations/${conversationId}/messages`, {
    method: 'POST',
    body: { body },
  })

export const markConversationRead = (conversationId: string) =>
  apiRequest(`/staff/me/conversations/${conversationId}/read`, { method: 'POST' })

// ---------- Organization admin (caller must be an ADMIN of the organization) ----------

export const getOrganizationDetails = (organizationId: string) =>
  apiGet<OrganizationDetails>(`/organizations/${organizationId}/details`)

export const inviteOrganizationStaff = (organizationId: string, input: InviteStaffInput) =>
  apiRequest(`/organizations/${organizationId}/staff`, { method: 'POST', body: input })

// ---------- Own profile ----------

export const updateMyProfile = (changes: UpdateMyProfileInput) =>
  apiRequest<UserProfile>('/staff/me', { method: 'PATCH', body: changes })

export const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024

/**
 * Asks the API for a presigned POST at `path`, uploads the file straight to S3
 * with it, and returns the object key to save on the profile or organization.
 */
async function uploadImage(path: string, file: File): Promise<string> {
  const { url, fields, key } = await apiRequest<{
    url: string
    fields: Record<string, string>
    key: string
  }>(path, { method: 'POST', body: { contentType: file.type } })

  // The file must be the last form field.
  const form = new FormData()
  for (const [name, value] of Object.entries(fields)) form.append(name, value)
  form.append('file', file)
  const upload = await fetch(url, { method: 'POST', body: form })
  if (!upload.ok) throw new Error('Could not upload the picture. Try a smaller image.')
  return key
}

/** Uploads a profile picture and saves it. Returns the updated profile (fresh signed avatarUrl). */
export async function uploadMyAvatar(file: File): Promise<UserProfile> {
  return updateMyProfile({ avatarKey: await uploadImage('/staff/me/avatar', file) })
}

// ---------- Organization settings (admins write; any member can read) ----------

const regionLabels: Record<string, string> = {
  'ca-central-1': 'Canada (ca-central-1)',
  'us-east-1': 'US East (us-east-1)',
  'us-west-2': 'US West (us-west-2)',
}

const toOrganizationSettings = (r: OrganizationSettingsResponse): OrganizationSettings => ({
  organizationId: r.organizationId,
  name: r.name,
  logoUrl: r.logoUrl,
  contactEmail: r.contactEmail ?? '',
  phone: r.phone ?? '',
  timeZone: r.timeZone ?? 'America/Toronto',
  dataRegion: r.dataRegion ? (regionLabels[r.dataRegion] ?? r.dataRegion) : 'Unknown',
})

export const getOrganizationSettings = (organizationId: string) =>
  apiGet<OrganizationSettingsResponse>(`/organizations/${organizationId}/settings`).then(
    toOrganizationSettings,
  )

/**
 * Saves settings changes. Only keys present in `changes` are sent; a logoUrl
 * of undefined means "remove the logo". Empty contact fields clear on the server.
 */
export function updateOrganizationSettings(
  organizationId: string,
  changes: Partial<OrganizationSettings>,
) {
  const body: Record<string, unknown> = {}
  for (const field of ['name', 'contactEmail', 'phone', 'timeZone'] as const) {
    if (changes[field] !== undefined) body[field] = changes[field]
  }
  if ('logoUrl' in changes && !changes.logoUrl) body.logoKey = null
  return apiRequest<OrganizationSettingsResponse>(`/organizations/${organizationId}/settings`, {
    method: 'PATCH',
    body,
  }).then(toOrganizationSettings)
}

/** Uploads a logo and saves it. Returns the updated settings (fresh signed logoUrl). */
export async function uploadOrganizationLogo(
  organizationId: string,
  file: File,
): Promise<OrganizationSettings> {
  const logoKey = await uploadImage(`/organizations/${organizationId}/logo`, file)
  return apiRequest<OrganizationSettingsResponse>(`/organizations/${organizationId}/settings`, {
    method: 'PATCH',
    body: { logoKey },
  }).then(toOrganizationSettings)
}
