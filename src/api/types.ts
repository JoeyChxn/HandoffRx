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
