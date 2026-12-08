interface GoldCornerProps {
  position: 'tl' | 'tr' | 'bl' | 'br';
  size?: number;
}

const ROTATION: Record<GoldCornerProps['position'], number> = { tl: 0, tr: 90, br: 180, bl: 270 };

/** Decorative gold filigree corner. Place inside a `position: relative` frame. */
export function GoldCorner({ position, size = 44 }: GoldCornerProps) {
  return (
    <svg
      className={`gold-corner gold-corner--${position}`}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.1}
      strokeLinecap="round"
      style={{ transform: `rotate(${ROTATION[position]}deg)` }}
    >
      <path d="M2 38 L2 2 L38 2" />
      <path d="M6 30 L6 6 L30 6" strokeWidth={0.6} />
      <path d="M6 6 C14 8 18 12 18 18 C12 18 8 14 6 6 Z" />
      <path d="M18 18 C22 14 27 13 31 15" />
      <path d="M18 18 C14 22 13 27 15 31" />
      <circle cx="33" cy="16" r="1.3" fill="currentColor" />
      <circle cx="16" cy="33" r="1.3" fill="currentColor" />
    </svg>
  );
}
