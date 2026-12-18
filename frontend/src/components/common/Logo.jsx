// Tanda Meridian: bola dunia dengan satu garis bujur berwarna kuningan. Dipakai di latar navy.
export default function Logo({ className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 ${className}`} aria-hidden="true" fill="none" strokeWidth="2">
      <circle cx="16" cy="16" r="13" className="stroke-sidebar-ink" />
      <path d="M3 16h26" className="stroke-sidebar-ink" />
      <ellipse cx="16" cy="16" rx="6" ry="13" className="stroke-sidebar-accent" />
    </svg>
  );
}
