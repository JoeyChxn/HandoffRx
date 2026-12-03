export interface UserProfile {
  userId: string
  email?: string
  givenName?: string
  familyName?: string
  status?: string
  /** Short-lived signed URL of the profile picture, if one is set. */
  avatarUrl?: string
  defaultLocationId?: string
  timeFormat?: '12h' | '24h'
  emailUrgentAlerts?: boolean
  emailNewMessages?: boolean
  dailyHandoffDigest?: boolean
}

/** Fields a user can change on their own profile (PATCH /staff/me). */
export interface UpdateMyProfileInput {
  givenName?: string
  familyName?: string
  /** null clears it ("last used"). */
  defaultLocationId?: string | null
  timeFormat?: '12h' | '24h'
  emailUrgentAlerts?: boolean
  emailNewMessages?: boolean
  dailyHandoffDigest?: boolean
  /** Key returned by the avatar upload endpoint; null removes the picture. */
  avatarKey?: string | null
}

export interface Location {
  locationId: string
  name?: string
  city?: string
  province?: string
  status?: string
}

export interface Organization {
  organizationId: string
  name?: string
  /** Short-lived signed URL of the logo; undefined shows initials. */
  logoUrl?: string
  role: 'ADMIN' | 'STAFF'
  locations: Location[]
}

export interface PlatformOrganization {
  organizationId: string
  name?: string
  /** Short-lived signed URL of the logo; undefined shows initials. */
  logoUrl?: string
  status?: 'ACTIVE' | 'INACTIVE'
}

export interface PlatformUser extends UserProfile {
  status?: 'ACTIVE' | 'DISABLED'
  userPoolType?: 'STAFF' | 'PATIENT'
  createdAt?: string
  updatedAt?: string
}

export interface CreateOrganizationInput {
  organizationName: string
  adminEmail: string
}

export interface OrganizationStaffMember {
  userId: string
  email?: string
  givenName?: string
  familyName?: string
  /** Short-lived signed URL of their profile picture, if set. */
  avatarUrl?: string
  role: 'ADMIN' | 'STAFF'
  /** Membership status. */
  status?: string
  locationIds: string[]
}

export interface OrganizationLocationDetails extends Location {
  addressLine1?: string
  addressLine2?: string
  postalCode?: string
  phone?: string
  assignedUsers: {
    userId: string
    email?: string
    avatarUrl?: string
    role: 'ADMIN' | 'STAFF'
    status?: string
  }[]
}

/** Response of GET /organizations/{id}/details (caller must be a member). */
export interface OrganizationDetails {
  organization: PlatformOrganization
  users: OrganizationStaffMember[]
  locations: OrganizationLocationDetails[]
}

/** One of a user's organizations, as seen by a platform admin (nothing filtered by status). */
export interface UserOrganization {
  organizationId: string
  name?: string
  organizationStatus?: string
  membershipStatus?: string
  role: 'ADMIN' | 'STAFF'
  /** Locations the user is assigned to. */
  locations: Location[]
}

export interface PlatformLocationDetails {
  location: Location & {
    organizationId: string
    addressLine1?: string
    addressLine2?: string
    postalCode?: string
    phone?: string
  }
  assignedUsers: {
    userId: string
    email?: string
    givenName?: string
    familyName?: string
    avatarUrl?: string
    role?: 'ADMIN' | 'STAFF'
    /** Assignment status. */
    status?: string
  }[]
}

export interface Notification {
  id: string
  kind: 'handoff' | 'alert' | 'mention' | 'system'
  /** Alerts only. */
  severity?: 'warning' | 'danger'
  title: string
  body: string
  /** Who triggered it, if a person did. */
  actor?: string
  location?: string
  /** ISO timestamp. */
  createdAt: string
  read: boolean
}

// ---------- Alerts (platform broadcasts) ----------

export type AlertSeverity = 'info' | 'warning' | 'danger'

/** A platform alert as a staff user sees it. */
export interface Alert {
  alertId: string
  title: string
  body: string
  severity: AlertSeverity
  createdAt: string
  read: boolean
}

/** A platform alert as the platform admin sees what was sent. */
export interface SentAlert {
  alertId: string
  title: string
  body: string
  severity: AlertSeverity
  createdAt: string
}

export interface SendAlertInput {
  title: string
  body: string
  severity: AlertSeverity
}

// ---------- Staff conversations ----------

export interface Participant {
  userId: string
  email?: string
  givenName?: string
  familyName?: string
  /** Short-lived signed URL of their profile picture, if set. */
  avatarUrl?: string
}

export interface Colleague extends Participant {
  role: 'ADMIN' | 'STAFF'
}

export interface Conversation {
  conversationId: string
  organizationId: string
  type: 'DIRECT' | 'GROUP'
  /** Groups only. */
  title?: string
  participants: Participant[]
  lastMessage: { preview: string; senderId: string; createdAt: string }
  unread: boolean
}

export interface Message {
  messageId: string
  senderId: string
  body: string
  createdAt: string
}

export interface CreateConversationInput {
  organizationId: string
  /** Other participants; one makes a direct conversation, several a group. */
  memberIds: string[]
  title?: string
  message: string
}

export interface InviteStaffInput {
  email: string
  /** Locations to assign the new staff member to (at least one). */
  locationIds: string[]
}

export interface OrganizationSettings {
  organizationId: string
  name: string
  /** Short-lived signed URL of the logo; undefined shows initials. */
  logoUrl?: string
  contactEmail: string
  phone: string
  /** IANA time zone, e.g. America/Toronto. */
  timeZone: string
  /** Read-only: where the organization's data is stored. */
  dataRegion: string
}

/** Settings as returned by GET/PATCH /organizations/{id}/settings. */
export interface OrganizationSettingsResponse {
  organizationId: string
  name: string
  logoUrl?: string
  contactEmail?: string
  phone?: string
  timeZone?: string
  /** AWS region code, e.g. ca-central-1. */
  dataRegion?: string
}

export interface MySettings {
  givenName: string
  familyName: string
  /** Read-only here: it's the sign-in identity. */
  email: string
  defaultLocationId?: string
  timeFormat: '12h' | '24h'
  emailUrgentAlerts: boolean
  emailNewMessages: boolean
  dailyHandoffDigest: boolean
}
