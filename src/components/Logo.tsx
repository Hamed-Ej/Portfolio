export function Logo({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="86 62 340 388" role="img" aria-label="HE logo" className={`block shrink-0 ${className ?? ''}`}>
      <g fill="none" stroke="currentColor" strokeWidth="26" strokeLinecap="square" strokeLinejoin="miter">
        <path d="M116 92 V420" />
        <path d="M236 92 V420" />
        <path d="M116 256 H236" />
        <path d="M236 92 H396" />
        <path d="M236 256 H370" />
        <path d="M236 420 H396" />
      </g>
    </svg>
  );
}
