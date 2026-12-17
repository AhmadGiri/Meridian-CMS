export default function Logo({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M9 10 L23 9 L16 23 Z"
        fill="none"
        stroke="#a9d6cd"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="10" r="3.5" fill="#e9a23b" />
      <circle cx="23" cy="9" r="3" fill="#a9d6cd" />
      <circle cx="16" cy="23" r="4" fill="#ffffff" />
    </svg>
  );
}
