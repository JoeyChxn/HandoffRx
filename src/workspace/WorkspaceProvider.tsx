import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getOrganizations, getProfile } from '../api/endpoints'
import type { Organization, UserProfile } from '../api/types'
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
 * Loads the signed-in user's profile, organizations and locations, and tracks
 * which organization/location is selected. A stale or missing stored selection
 * falls back to the first available organization / location.
 */
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<WorkspaceContextValue['status']>('loading')
  const [error, setError] = useState<string>()
  const [profile, setProfile] = useState<UserProfile>()
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [selection, setSelection] = useState<Selection>(loadSelection)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    Promise.all([getProfile(), getOrganizations()])
      .then(([p, orgs]) => {
        if (cancelled) return
        setProfile(p)
        setOrganizations(orgs)
        setError(undefined)
        setStatus('ready')
      })
      .catch((e: Error) => {
        if (cancelled) return
        setError(e.message)
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [reloadCount])

  const persist = useCallback((next: Selection) => {
    setSelection(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Selection just won't survive a reload.
    }
  }, [])

  const value = useMemo<WorkspaceContextValue>(() => {
    const organization =
      organizations.find((o) => o.organizationId === selection.organizationId) ?? organizations[0]
    const location =
      organization?.locations.find((l) => l.locationId === selection.locationId) ??
      organization?.locations[0]

    return {
      status,
      error,
      profile,
      organizations,
      organization,
      location,
      // Switching organization resets the location to that organization's first.
      selectOrganization: (organizationId) => persist({ organizationId }),
      selectLocation: (locationId) =>
        persist({ organizationId: organization?.organizationId, locationId }),
      reload: () => {
        setStatus('loading')
        setReloadCount((n) => n + 1)
      },
    }
  }, [status, error, profile, organizations, selection, persist])

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}
