import { useId } from 'react';

interface RoseCornerProps {
  position: 'tl' | 'tr' | 'bl' | 'br';
  size?: number;
  className?: string;
}

const ROTATION: Record<RoseCornerProps['position'], number> = { tl: 0, tr: 90, br: 180, bl: 270 };

/** Blush rose with leaves, drawn for the top-left corner and rotated for the others. */
export function RoseCorner({ position, size = 64, className }: RoseCornerProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const petal = `rose-petal-${id}`;
  const inner = `rose-inner-${id}`;
  const leaf = `rose-leaf-${id}`;

  return (
    <svg
      className={`rose-corner rose-corner--${position} ${className ?? ''}`}
      width={size}
      height={size}
      viewBox="0 0 80 80"
      aria-hidden="true"
      style={{ transform: `rotate(${ROTATION[position]}deg)` }}
    >
      <defs>
        <radialGradient id={petal} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#fbe1df" />
          <stop offset="0.6" stopColor="#eeb3b3" />
          <stop offset="1" stopColor="#d4848b" />
        </radialGradient>
        <radialGradient id={inner} cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor="#c45c6a" />
          <stop offset="1" stopColor="#e39a9f" />
        </radialGradient>
        <linearGradient id={leaf} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a9bf8e" />
          <stop offset="1" stopColor="#6f8a5a" />
        </linearGradient>
      </defs>

      {/* Leaves */}
      <path d="M30 30C40 40 56 44 70 40C60 30 44 26 30 30Z" fill={`url(#${leaf})`} />
      <path d="M30 30C40 40 44 56 40 70C30 60 26 44 30 30Z" fill={`url(#${leaf})`} />
      <path d="M34 33Q50 39 64 39M33 34Q39 50 39 64" fill="none" stroke="#5b7449" strokeWidth="0.7" strokeOpacity="0.6" />

      {/* Bloom */}
      <g transform="translate(26 26)">
        <circle r="19" fill={`url(#${petal})`} />
        <path d="M-17 -4C-14 -15 -2 -20 8 -16C2 -12 -6 -8 -17 -4Z" fill="#f7cfcd" />
        <path d="M16 -6C18 6 10 16 -2 17C4 10 10 2 16 -6Z" fill="#e7a3a6" />
        <path d="M-12 12C-16 4 -14 -6 -6 -10C-6 -2 -8 6 -12 12Z" fill="#f2c0c0" />
        <circle r="10" fill={`url(#${inner})`} />
        <path d="M-5 -2C-4 -7 3 -8 6 -3C7 2 2 6 -2 5C-5 4 -6 0 -3 -2C-1 -3 2 -2 2 1" fill="none" stroke="#8f3446" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M-15 -10C-8 -18 6 -19 14 -11" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
      </g>
    </svg>
  );
}
