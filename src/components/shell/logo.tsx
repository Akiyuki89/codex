export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 44" className={className} aria-hidden="true">
      <g fill="none" strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round">
        <path
          stroke="var(--verde)"
          d="M16 3h-2a6 6 0 0 0-6 6v7a6 6 0 0 1-5 6 6 6 0 0 1 5 6v7a6 6 0 0 0 6 6h2"
        />
        <path
          stroke="var(--lilas)"
          d="M32 3h2a6 6 0 0 1 6 6v7a6 6 0 0 0 5 6 6 6 0 0 0-5 6v7a6 6 0 0 1-6 6h-2"
        />
      </g>
      <path d="M24 19l3 3-3 3-3-3z" fill="var(--texto)" />
    </svg>
  );
}
