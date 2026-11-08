import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useIsPlatformAdmin, useMyOrganizations, useProfile } from '../api/queries'
import { WorkspaceContext, type WorkspaceContextValue } from './context'

const STORAGE_KEY = 'workspace-selection'

interface Selection {
  organizationId?: string
  locationId?: string
}

function loadSelection(): Selection {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
  } catch {
    return {}
  }
}

/**
 * Exposes the signed-in user's profile, organizations and locations (fetched and
 * cached by React Query), and tracks which organization/location is selected.
 * A stale or missing stored selection falls back to the first available one.
 */
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const profileQuery = useProfile()
  const orgsQuery = useMyOrganizations()
  const isPlatformAdmin = useIsPlatformAdmin()
  const [selection, setSelection] = useState<Selection>(loadSelection)

  const persist = useCallback((next: Selection) => {
    setSelection(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Selection just won't survive a reload.
    }
  }, [])

  const profile = profileQuery.data
  const organizations = useMemo(() => orgsQuery.data ?? [], [orgsQuery.data])
  const failed = profileQuery.error ?? orgsQuery.error
  const retrying = profileQuery.isFetching || orgsQuery.isFetching
  const status: WorkspaceContextValue['status'] = failed
    ? retrying
      ? 'loading'
      : 'error'
    : profileQuery.isSuccess && orgsQuery.isSuccess
      ? 'ready'
      : 'loading'
  const { refetch: refetchProfile } = profileQuery
  const { refetch: refetchOrgs } = orgsQuery

  const value = useMemo<WorkspaceContextValue>(() => {
    const organization =
      organizations.find((o) => o.organizationId === selection.organizationId) ?? organizations[0]
    const location =
      organization?.locations.find((l) => l.locationId === selection.locationId) ??
      organization?.locations[0]

    return {
      status,
      error: failed?.message,
      profile,
      organizations,
      organization,
      location,
      isPlatformAdmin,
      // Switching organization resets the location to that organization's first.
      selectOrganization: (organizationId) => persist({ organizationId }),
      selectLocation: (locationId) =>
        persist({ organizationId: organization?.organizationId, locationId }),
      reload: () => {
        refetchProfile()
        refetchOrgs()
      },
    }
  }, [status, failed, profile, organizations, selection, isPlatformAdmin, persist, refetchProfile, refetchOrgs])

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}
