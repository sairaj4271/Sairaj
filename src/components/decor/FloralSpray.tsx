import { useId } from 'react';
import './FloralSpray.css';

interface FloralSprayProps {
  position: 'tl' | 'tr' | 'bl' | 'br';
  /** 'jasmine' = sage stem with jasmine blossoms; 'rose' adds a blush rose at the base. */
  variant?: 'jasmine' | 'rose';
  size?: number;
  className?: string;
}

const FLIP: Record<FloralSprayProps['position'], string> = {
  tl: 'none',
  tr: 'scaleX(-1)',
  bl: 'scaleY(-1)',
  br: 'scale(-1, -1)',
};

/** Five-petal jasmine flower. */
function Jasmine({ x, y, r, rot = 0 }: { x: number; y: number; r: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.62} rx={r * 0.34} ry={r * 0.62} fill="#fffdf7" stroke="#e6dcc6" strokeWidth="0.5" transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.2} fill="#f2d98f" />
    </g>
  );
}

/**
 * Restrained corner spray (drawn for the top-left corner and mirrored for the others):
 * a curved sage stem with leaves, jasmine blossoms and buds, optionally a blush rose.
 * Decorative only; pointer-events disabled and kept to the corners so it never covers content.
 */
export function FloralSpray({ position, variant = 'jasmine', size = 150, className }: FloralSprayProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  return (
    <svg
      className={`floral-spray floral-spray--${position} ${className ?? ''}`}
      width={size}
      height={size}
      viewBox="0 0 160 160"
      aria-hidden="true"
      style={{ transform: FLIP[position] }}
    >
      <defs>
        <linearGradient id={`leaf-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b9c7a3" />
          <stop offset="1" stopColor="#87a06e" />
        </linearGradient>
        <radialGradient id={`rose-${id}`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#fbe3e1" />
          <stop offset="0.6" stopColor="#eab3b4" />
          <stop offset="1" stopColor="#cf8a90" />
        </radialGradient>
      </defs>

      {/* stems */}
      <path d="M4 6C40 24 70 46 92 82C104 102 112 122 116 150" fill="none" stroke="#9fb08a" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M30 18C34 40 46 54 64 62" fill="none" stroke="#9fb08a" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M62 54C80 50 98 54 114 64" fill="none" stroke="#9fb08a" strokeWidth="1.1" strokeLinecap="round" />

      {/* leaves */}
      <g fill={`url(#leaf-${id})`}>
        <path d="M24 14C32 4 46 4 52 10C42 16 32 18 24 14Z" />
        <path d="M50 40C52 28 62 22 70 24C66 34 58 40 50 40Z" />
        <path d="M74 66C86 60 98 64 102 72C90 74 80 72 74 66Z" />
        <path d="M92 96C90 84 96 74 104 72C106 84 100 92 92 96Z" />
        <path d="M100 120C110 114 120 118 122 126C112 128 104 126 100 120Z" />
      </g>
      <path d="M26 13C36 9 44 9 50 10M52 38C58 32 64 27 69 25M76 66C86 66 94 68 100 71" fill="none" stroke="#6f8a5a" strokeWidth="0.5" opacity="0.6" />

      {/* jasmine blossoms and buds */}
      <Jasmine x={40} y={28} r={9} rot={10} />
      <Jasmine x={84} y={56} r={8} rot={-20} />
      <Jasmine x={66} y={74} r={7} rot={30} />
      <Jasmine x={110} y={100} r={7.5} rot={5} />
      <g fill="#fffdf7" stroke="#e6dcc6" strokeWidth="0.5">
        <ellipse cx="20" cy="30" rx="2.6" ry="5" transform="rotate(-30 20 30)" />
        <ellipse cx="114" cy="66" rx="2.4" ry="4.6" transform="rotate(60 114 66)" />
        <ellipse cx="96" cy="132" rx="2.4" ry="4.6" transform="rotate(20 96 132)" />
      </g>

      {variant === 'rose' && (
        <g transform="translate(20 20)">
          <circle r="15" fill={`url(#rose-${id})`} />
          <path d="M-12 -3C-10 -12 0 -15 8 -12C2 -9 -4 -6 -12 -3Z" fill="#f7d3d1" />
          <circle r="8" fill="#e39a9f" />
          <path d="M-4 -1C-3 -6 3 -6 5 -2C6 2 2 5 -1 4C-4 3 -4 0 -2 -1" fill="none" stroke="#a8505e" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
