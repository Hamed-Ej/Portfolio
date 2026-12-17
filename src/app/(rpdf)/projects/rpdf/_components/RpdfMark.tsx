type RpdfMarkProps = {
  className?: string;
};

/** The rPDF app mark: orange rounded square with a dark open book glyph. */
export function RpdfMark({ className }: RpdfMarkProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="14" fill="#FF7A1A" />
      <g
        transform="translate(10 10) scale(1.833333)"
        fill="none"
        stroke="#1A0D02"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 6.5C10.5 5 8.5 4.5 4 4.5v13c4.5 0 6.5.5 8 2 1.5-1.5 3.5-2 8-2v-13c-4.5 0-6.5.5-8 2z" />
        <path d="M12 6.5v13" />
      </g>
    </svg>
  );
}
