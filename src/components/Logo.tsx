/**
 * HandoffRx mark (unofficial): an "R" whose leg becomes a handoff arrow, forming ℞.
 * Keep the path in sync with public/favicon.svg.
 */
export const LOGO_PATH = 'M14 32V12h6a5.5 5.5 0 0 1 0 11h-6M19 23l11 10M24 33h6v-6'

export function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <rect width="44" height="44" rx="12" fill="var(--accent)" />
      <path
        d={LOGO_PATH}
        stroke="var(--accent-text)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
