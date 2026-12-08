import { useId } from 'react';

/** Wine silk tassel with a gold cap, hanging from a short cord. */
export function Tassel({ className }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const silk = `tassel-silk-${id}`;
  const gold = `tassel-gold-${id}`;

  return (
    <svg className={className} width="34" height="96" viewBox="0 0 34 96" aria-hidden="true">
      <defs>
        <linearGradient id={silk} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a1220" />
          <stop offset="0.45" stopColor="#8c2a40" />
          <stop offset="1" stopColor="#3e0f1b" />
        </linearGradient>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9a7428" />
          <stop offset="0.4" stopColor="#f4e1a6" />
          <stop offset="1" stopColor="#a8822f" />
        </linearGradient>
      </defs>
      {/* Cord */}
      <path d="M17 0V26" stroke={`url(#${gold})`} strokeWidth="2" />
      {/* Knot bead */}
      <circle cx="17" cy="30" r="6" fill={`url(#${silk})`} />
      <circle cx="15" cy="28" r="1.6" fill="#fff" fillOpacity="0.35" />
      {/* Gold cap */}
      <path d="M9 37H25L23 45H11Z" fill={`url(#${gold})`} />
      <path d="M10 40H24" stroke="#7a5a1e" strokeWidth="0.6" />
      {/* Fringe */}
      <path d="M11 45H23L28 88C22 92 12 92 6 88Z" fill={`url(#${silk})`} />
      <g stroke="#2e0812" strokeOpacity="0.45" strokeWidth="0.7">
        <path d="M12 47L9 88M15 47L14 90M17 47V91M19 47L20 90M22 47L25 88" />
      </g>
      <path d="M13 48L11 86" stroke="#fff" strokeOpacity="0.18" strokeWidth="1.2" />
      {/* Gold band */}
      <rect x="10.5" y="50" width="13" height="2.4" fill={`url(#${gold})`} />
    </svg>
  );
}
