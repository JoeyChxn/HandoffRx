import { useWorkspace } from './useWorkspace'

/** Formats a timestamp as a time of day in the user's preferred 12- or 24-hour format. */
export function useFormatTime() {
  const { profile } = useWorkspace()
  const hour12 = (profile?.timeFormat ?? '12h') === '12h'
  return (iso: string) =>
    new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12 })
}

/** Formats a timestamp as a date and time in the user's preferred 12- or 24-hour format. */
export function useFormatDateTime() {
  const { profile } = useWorkspace()
  const hour12 = (profile?.timeFormat ?? '12h') === '12h'
  return (iso: string) =>
    new Date(iso).toLocaleString([], {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12,
    })
}
