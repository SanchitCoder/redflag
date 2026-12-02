export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true">
        <path d="M3 2v24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M5 4h17l-4.5 6L22 16H5z" className="fill-signal" />
      </svg>
      <span className="font-heading text-xl font-bold tracking-tight">
        <span className="text-signal">Red</span>Flag
      </span>
    </span>
  )
}
