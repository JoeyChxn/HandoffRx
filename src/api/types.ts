export interface UserProfile {
  userId: string
  email?: string
  givenName?: string
  familyName?: string
  status?: string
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
  role: 'ADMIN' | 'STAFF'
  locations: Location[]
}

export interface PlatformOrganization {
  organizationId: string
  name?: string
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
  assignedUsers: { userId: string; email?: string; role: 'ADMIN' | 'STAFF'; status?: string }[]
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
    role?: 'ADMIN' | 'STAFF'
    /** Assignment status. */
    status?: string
  }[]
}
