// Simbol kode <>, sama dengan public/favicon.svg.
export default function LogoMark() {
  return (
    <svg viewBox="0 0 32 32" className="logo-mark" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="9" fill="var(--blue)" />
      <path
        d="M13 9.5L6.5 16l6.5 6.5M19 9.5l6.5 6.5-6.5 6.5"
        fill="none"
        stroke="var(--yellow)"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
