export function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <rect width="44" height="44" rx="12" fill="var(--accent)" />
      <path
        d="M15 22h14M22 15v14"
        stroke="var(--accent-text)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
