import { createContext } from 'react'
import type { Location, Organization, UserProfile } from '../api/types'

export interface WorkspaceContextValue {
  status: 'loading' | 'ready' | 'error'
  error?: string
  profile?: UserProfile
  organizations: Organization[]
  /** Currently selected organization (undefined if the user has none). */
  organization?: Organization
  /** Currently selected location within the organization. */
  location?: Location
  selectOrganization(organizationId: string): void
  selectLocation(locationId: string): void
  /** undefined while checking; true only if the server lets this user call /platform/*. */
  isPlatformAdmin?: boolean
  reload(): void
}

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)
