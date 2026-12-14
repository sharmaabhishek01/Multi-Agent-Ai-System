/** Brand mark: a route that bends toward a marigold destination. */
export default function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--brand)" />
      <path
        d="M9 22 L9 14 Q9 10 13 10 L19 10"
        fill="none"
        stroke="var(--on-brand)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="9" cy="23" r="2.6" fill="var(--on-brand)" />
      <circle cx="22.5" cy="10" r="3.2" fill="var(--sun)" />
    </svg>
  );
}
