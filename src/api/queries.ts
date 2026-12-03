import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createConversation,
  getOrganizationSettings,
  updateOrganizationSettings,
  uploadOrganizationLogo,
  updateMyProfile,
  uploadMyAvatar,
  createPlatformOrganization,
  getAlerts,
  getColleagues,
  getConversations,
  getMessages,
  getOrganizationDetails,
  getOrganizations,
  getPlatformLocation,
  getPlatformOrganization,
  getPlatformOrganizationDetails,
  getPlatformOrganizations,
  getPlatformUser,
  getPlatformUserOrganizations,
  getPlatformUsers,
  getProfile,
  getSentAlerts,
  inviteOrganizationStaff,
  markAllAlertsRead,
  markConversationRead,
  sendAlert,
  sendMessage,
  setAlertRead,
  updatePlatformOrganization,
  updatePlatformUser,
} from './endpoints'
import type {
  Alert,
  UpdateMyProfileInput,
  CreateOrganizationInput,
  InviteStaffInput,
  MySettings,
  Notification,
  OrganizationSettings,
  SendAlertInput,
  UserProfile,
} from './types'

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
  alerts: ['me', 'alerts'] as const,
  conversations: ['me', 'conversations'] as const,
  conversationMessages: (conversationId: string) =>
    ['me', 'conversations', conversationId, 'messages'] as const,
  colleagues: (organizationId: string) => ['organizations', organizationId, 'colleagues'] as const,
  platformAlerts: ['platform', 'alerts'] as const,
  organizationSettings: (organizationId: string) =>
    ['organizations', organizationId, 'settings'] as const,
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

// ---------- Inbox (platform alerts) ----------

const alertToNotification = (a: Alert): Notification => ({
  id: a.alertId,
  kind: 'alert',
  severity: a.severity === 'info' ? undefined : a.severity,
  title: a.title,
  body: a.body,
  createdAt: a.createdAt,
  read: a.read,
})

export const useNotifications = () =>
  useQuery({
    queryKey: queryKeys.alerts,
    queryFn: getAlerts,
    select: (alerts) => alerts.map(alertToNotification),
    // Poll so new alerts show up without a reload.
    refetchInterval: 30_000,
  })

/** Optimistic: the list updates instantly, and rolls back if the request fails. */
function useOptimisticAlerts<V>(
  mutationFn: (vars: V) => Promise<unknown>,
  apply: (list: Alert[], vars: V) => Alert[],
) {
  const queryClient = useQueryClient()
  const key = queryKeys.alerts
  return useMutation({
    mutationFn,
    onMutate: async (vars: V) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<Alert[]>(key)
      if (previous) queryClient.setQueryData(key, apply(previous, vars))
      return { previous }
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}

export const useSetNotificationRead = () =>
  useOptimisticAlerts(
    ({ id, read }: { id: string; read: boolean }) => setAlertRead(id, read),
    (list, { id, read }) => list.map((a) => (a.alertId === id ? { ...a, read } : a)),
  )

export const useMarkAllNotificationsRead = () =>
  useOptimisticAlerts<void>(
    () => markAllAlertsRead(),
    (list) => list.map((a) => ({ ...a, read: true })),
  )

// ---------- Messages (staff conversations, polled) ----------

export const useConversations = () =>
  useQuery({
    queryKey: queryKeys.conversations,
    queryFn: getConversations,
    refetchInterval: 15_000,
  })

/** Unread platform alerts plus unread conversations: the inbox badge. */
export const useUnreadCount = () => {
  const { data: alerts } = useNotifications()
  const { data: conversations } = useConversations()
  return (
    (alerts?.filter((n) => !n.read).length ?? 0) +
    (conversations?.filter((c) => c.unread).length ?? 0)
  )
}

/** Other active members of an organization, to pick conversation participants from. */
export const useColleagues = (organizationId: string | undefined) =>
  useQuery({
    queryKey: queryKeys.colleagues(organizationId ?? ''),
    queryFn: () => getColleagues(organizationId!),
    enabled: !!organizationId,
  })

export const useConversationMessages = (conversationId: string | null) =>
  useQuery({
    queryKey: queryKeys.conversationMessages(conversationId ?? ''),
    queryFn: () => getMessages(conversationId!),
    enabled: !!conversationId,
    refetchInterval: 5_000,
  })

export function useCreateConversation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createConversation,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.conversations }),
  })
}

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: string) => sendMessage(conversationId, body),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.conversationMessages(conversationId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.conversations, exact: true }),
      ]),
  })
}

export function useMarkConversationRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markConversationRead,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.conversations, exact: true }),
  })
}

// ---------- Platform alerts (admin) ----------

export const useSentAlerts = () =>
  useQuery({ queryKey: queryKeys.platformAlerts, queryFn: getSentAlerts })

export function useSendAlert() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: SendAlertInput) => sendAlert(input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.platformAlerts }),
        queryClient.invalidateQueries({ queryKey: queryKeys.alerts }),
      ]),
  })
}

// ---------- Organization admin ----------

/** Staff and locations of an organization, for its admins. */
export const useOrganizationDetails = (organizationId: string | undefined) =>
  useQuery({
    queryKey: ['organizations', organizationId ?? '', 'details'],
    queryFn: () => getOrganizationDetails(organizationId!),
    enabled: !!organizationId,
  })

export function useInviteStaff(organizationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: InviteStaffInput) => inviteOrganizationStaff(organizationId, input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['organizations', organizationId] }),
        // The platform admin lists may include this new user.
        queryClient.invalidateQueries({ queryKey: queryKeys.platform }),
      ]),
  })
}

// ---------- Settings ----------

/** Shared by settings mutations so the UI can show "Saving…" for any of them. */
export const settingsMutationKey = ['settings'] as const

/** The signed-in user's own settings, read from their profile with defaults applied. */
export const useMySettings = () =>
  useQuery({
    queryKey: queryKeys.profile,
    queryFn: getProfile,
    select: (p): MySettings => ({
      givenName: p.givenName ?? '',
      familyName: p.familyName ?? '',
      email: p.email ?? '',
      defaultLocationId: p.defaultLocationId,
      timeFormat: p.timeFormat ?? '12h',
      emailUrgentAlerts: p.emailUrgentAlerts ?? true,
      emailNewMessages: p.emailNewMessages ?? false,
      dailyHandoffDigest: p.dailyHandoffDigest ?? true,
    }),
  })

export const useOrganizationSettings = (organizationId: string) =>
  useQuery({
    queryKey: queryKeys.organizationSettings(organizationId),
    queryFn: () => getOrganizationSettings(organizationId),
    enabled: !!organizationId,
  })

/**
 * Optimistic patch of a cached object; rolls back if the save fails.
 * `patch` says how the changes apply to the cached shape.
 */
function useSettingsMutation<Cache extends object, Changes extends object>(
  key: readonly unknown[],
  save: (changes: Changes) => Promise<unknown>,
  patch: (previous: Cache, changes: Changes) => Cache = (previous, changes) => ({
    ...previous,
    ...changes,
  }),
  /** Other cached queries that show this data (e.g. lists with the org's name and logo). */
  alsoRefresh: readonly (readonly unknown[])[] = [],
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: settingsMutationKey,
    mutationFn: save,
    onMutate: async (changes: Changes) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<Cache>(key)
      if (previous) queryClient.setQueryData<Cache>(key, patch(previous, changes))
      return { previous }
    },
    onError: (_error, _changes, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous)
    },
    // Refetch only after the last overlapping save, so an earlier response can't
    // overwrite a newer change that's still showing optimistically.
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: settingsMutationKey }) === 1) {
        return Promise.all(
          [key, ...alsoRefresh].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
        )
      }
    },
  })
}

/** Settings fields the server accepts; email is the sign-in identity and can't change. */
const editableSettings = [
  'givenName',
  'familyName',
  'timeFormat',
  'emailUrgentAlerts',
  'emailNewMessages',
  'dailyHandoffDigest',
] as const

/**
 * Turns settings changes into a profile PATCH body. Only keys present in
 * `changes` are sent; `defaultLocationId: undefined` means "last used", which
 * the server stores as cleared (null).
 */
function toProfileChanges(changes: Partial<MySettings>): UpdateMyProfileInput {
  const body: Record<string, unknown> = {}
  for (const field of editableSettings) {
    if (changes[field] !== undefined) body[field] = changes[field]
  }
  if ('defaultLocationId' in changes) body.defaultLocationId = changes.defaultLocationId ?? null
  return body as UpdateMyProfileInput
}

export const useUpdateMySettings = () =>
  useSettingsMutation<UserProfile, Partial<MySettings>>(
    queryKeys.profile,
    (changes) => updateMyProfile(toProfileChanges(changes)),
    (profile, changes) => {
      const { defaultLocationId, ...rest } = toProfileChanges(changes)
      const next: UserProfile = { ...profile, ...rest }
      if ('defaultLocationId' in toProfileChanges(changes)) {
        if (defaultLocationId) next.defaultLocationId = defaultLocationId
        else delete next.defaultLocationId
      }
      return next
    },
  )

export const useUpdateOrganizationSettings = (organizationId: string) =>
  useSettingsMutation<OrganizationSettings, Partial<OrganizationSettings>>(
    queryKeys.organizationSettings(organizationId),
    (changes) => updateOrganizationSettings(organizationId, changes),
    undefined,
    // The sidebar and platform list show the name and logo too.
    [queryKeys.myOrganizations, queryKeys.platformOrganizations],
  )

/** Uploads an organization logo (admins only) and refreshes the cached settings with its signed URL. */
export function useUploadOrganizationLogo(organizationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => uploadOrganizationLogo(organizationId, file),
    onSuccess: (settings) => {
      queryClient.setQueryData(queryKeys.organizationSettings(organizationId), settings)
      // The sidebar and platform list show the logo too.
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.myOrganizations }),
        queryClient.invalidateQueries({ queryKey: queryKeys.platformOrganizations }),
      ])
    },
  })
}

/** Uploads a new profile picture and refreshes the cached profile with its signed URL. */
export function useUploadAvatar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: uploadMyAvatar,
    onSuccess: (profile) => queryClient.setQueryData(queryKeys.profile, profile),
  })
}

export function useRemoveAvatar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => updateMyProfile({ avatarKey: null }),
    onSuccess: (profile) => queryClient.setQueryData(queryKeys.profile, profile),
  })
}
