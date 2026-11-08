/**
 * MOCK settings API. In-memory, resets on page reload.
 * To go live, replace these functions with apiRequest calls in endpoints.ts and
 * update the imports in queries.ts. Seeds come from data the app already has
 * (organization name, profile), so the mock looks right for whoever signs in.
 */
import type { OrganizationSettings } from './types'

const delay = <T,>(value: T) => new Promise<T>((r) => setTimeout(() => r(value), 250))

const organizations = new Map<string, OrganizationSettings>()

function organizationRecord(organizationId: string, seedName = 'Organization') {
  if (!organizations.has(organizationId)) {
    organizations.set(organizationId, {
      organizationId,
      name: seedName,
      contactEmail: '',
      phone: '',
      timeZone: 'America/Toronto',
      dataRegion: 'Canada (ca-central-1)',
      requirePharmacistSignOff: true,
      escalateUnacknowledgedAlerts: true,
      handoffReminderMinutes: 15,
    })
  }
  return organizations.get(organizationId)!
}

export const getOrganizationSettings = (organizationId: string, seedName?: string) =>
  delay({ ...organizationRecord(organizationId, seedName) })

// Writes happen synchronously, before any await, so overlapping saves can't
// overwrite each other with stale reads (a real PATCH merges server-side too).
export function updateOrganizationSettings(
  organizationId: string,
  changes: Partial<OrganizationSettings>,
) {
  const next = { ...organizationRecord(organizationId), ...changes, organizationId }
  organizations.set(organizationId, next)
  return delay({ ...next })
}
