import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createPlatformOrganization,
  getOrganizations,
  getPlatformLocation,
  getPlatformOrganization,
  getPlatformOrganizationDetails,
  getPlatformOrganizations,
  getPlatformUser,
  getPlatformUserOrganizations,
  getPlatformUsers,
  getProfile,
  updatePlatformOrganization,
  updatePlatformUser,
} from './endpoints'
import type { CreateOrganizationInput } from './types'

/**
 * Query keys in one place, so invalidation can't drift from the queries.
 * Keys are per session: the cache is cleared on sign-out (see AuthProvider).
 */
export const queryKeys = {
  profile: ['me', 'profile'] as const,
  myOrganizations: ['me', 'organizations'] as const,
  platform: ['platform'] as const,
  platformOrganizations: ['platform', 'organizations'] as const,
  platformUsers: ['platform', 'users'] as const,
}

// ---------- Signed-in user ----------

export const useProfile = () => useQuery({ queryKey: queryKeys.profile, queryFn: getProfile })

export const useMyOrganizations = () =>
  useQuery({ queryKey: queryKeys.myOrganizations, queryFn: getOrganizations })

// ---------- Platform admin ----------

export const usePlatformOrganizations = (options: { enabled?: boolean } = {}) =>
  useQuery({
    queryKey: queryKeys.platformOrganizations,
    queryFn: getPlatformOrganizations,
    ...options,
  })

export const usePlatformUsers = () =>
  useQuery({ queryKey: queryKeys.platformUsers, queryFn: getPlatformUsers })

/**
 * The server decides who is a platform admin, so probe an admin-only endpoint.
 * Shares its cache with usePlatformOrganizations, so the admin page opens instantly.
 * Returns undefined while checking.
 */
export function useIsPlatformAdmin(): boolean | undefined {
  const query = usePlatformOrganizations()
  if (query.isSuccess) return true
  // 403 means "not an admin". Other failures also hide the admin UI, matching the
  // old behaviour; the admin page itself would fail the same way.
  if (query.isError) return false
  return undefined
}

export const usePlatformOrganization = (organizationId: string) =>
  useQuery({
    queryKey: [...queryKeys.platformOrganizations, organizationId],
    queryFn: () => getPlatformOrganization(organizationId),
  })

/** Staff and locations for any organization (platform admin only). */
export const usePlatformOrganizationDetails = (organizationId: string) =>
  useQuery({
    queryKey: ['organizations', organizationId, 'details'],
    queryFn: () => getPlatformOrganizationDetails(organizationId),
    retry: false,
  })

export const usePlatformUser = (userId: string) =>
  useQuery({
    queryKey: [...queryKeys.platformUsers, userId],
    queryFn: () => getPlatformUser(userId),
  })

export const usePlatformUserOrganizations = (userId: string) =>
  useQuery({
    queryKey: [...queryKeys.platformUsers, userId, 'organizations'],
    queryFn: () => getPlatformUserOrganizations(userId),
  })

export const usePlatformLocation = (organizationId: string, locationId: string) =>
  useQuery({
    queryKey: [...queryKeys.platformOrganizations, organizationId, 'locations', locationId],
    queryFn: () => getPlatformLocation(organizationId, locationId),
  })

export function useCreateOrganization() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateOrganizationInput) => createPlatformOrganization(input),
    // A new org may also create its admin user, or add the current user to it.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.platform }),
        queryClient.invalidateQueries({ queryKey: queryKeys.myOrganizations }),
      ]),
  })
}

export function useUpdateOrganization() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      organizationId,
      changes,
    }: {
      organizationId: string
      changes: Parameters<typeof updatePlatformOrganization>[1]
    }) => updatePlatformOrganization(organizationId, changes),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.platformOrganizations }),
        queryClient.invalidateQueries({ queryKey: queryKeys.myOrganizations }),
        queryClient.invalidateQueries({ queryKey: ['organizations'] }),
      ]),
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      userId,
      changes,
    }: {
      userId: string
      changes: Parameters<typeof updatePlatformUser>[1]
    }) => updatePlatformUser(userId, changes),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.platformUsers }),
        queryClient.invalidateQueries({ queryKey: queryKeys.profile }),
      ]),
  })
}
