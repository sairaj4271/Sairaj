import { useId, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { AnimatedMapRoute, ROUTE_END, ROUTE_TIMING } from './AnimatedMapRoute';

interface IllustratedWeddingMapProps {
  /** Confirmed Google Maps link (the whole card and the pin both open it). */
  href: string;
  venueName: string;
}

/** Decorative tree clusters (x, y, scale). */
const TREES: [number, number, number][] = [
  [60, 92, 1], [118, 70, 0.8], [196, 120, 0.9], [258, 70, 0.75], [300, 352, 0.9], [236, 372, 0.7],
  [518, 300, 1], [560, 250, 0.8], [520, 352, 0.85], [372, 96, 0.8], [548, 78, 0.75], [146, 360, 0.8],
];

const PIN_DELAY = ROUTE_TIMING.draw + ROUTE_TIMING.drawFor - 0.15;

function Tree({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="13" rx="13" ry="3.5" fill="#b8a27a" opacity="0.35" />
      <path d="M0 13V2" stroke="#8a6a3c" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="-6" cy="-2" r="8" fill="#93a877" />
      <circle cx="6" cy="-3" r="8.5" fill="#86a06c" />
      <circle cx="0" cy="-10" r="9" fill="#a3b886" />
      <circle cx="-3" cy="-13" r="3" fill="#c3d3a8" opacity="0.8" />
    </g>
  );
}

function MiniRose({ x, y, r, rotate = 0 }: { x: number; y: number; r: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <ellipse cx={r * 1.1} cy={r * 0.6} rx={r * 0.9} ry={r * 0.38} fill="#8fa477" transform="rotate(25)" />
      <ellipse cx={-r * 1.05} cy={r * 0.5} rx={r * 0.85} ry={r * 0.35} fill="#7f9a68" transform="rotate(-30)" />
      <circle r={r} fill="#eeb3b3" />
      <circle r={r * 0.62} fill="#e39a9f" />
      <path d={`M${-r * 0.3} 0a${r * 0.3} ${r * 0.3} 0 1 1 ${r * 0.45} ${r * 0.2}`} stroke="#b85462" strokeWidth="1.1" fill="none" />
    </g>
  );
}

/**
 * Luxury illustrated wedding map. Decorative only (no invented road names or landmarks);
 * the entire card and the destination pin open the confirmed Google Maps link.
 * The route animation plays once when the map scrolls into view.
 */
export function IllustratedWeddingMap({ href, venueName }: IllustratedWeddingMapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.45 });
  const reduce = useReducedMotion() ?? false;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  return (
    <motion.div
      ref={ref}
      className="loc-map"
      initial={{ opacity: 0, y: 24 }}
      animate={inView || reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: reduce ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* The whole card is one link (pin below is a second link to the same URL). */}
      <a className="loc-map__link" href={href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${venueName} in Google Maps`} />
      {/* visual hint only; clicks pass through to the card link */}
      <span className="loc-map__chip" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1h5" />
        </svg>
        Open in Google Maps
      </span>

      <svg className="loc-map__art" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <radialGradient id={`paper-${uid}`} cx="0.5" cy="0.45" r="0.75">
            <stop offset="0" stopColor="#fffaf2" />
            <stop offset="0.7" stopColor="#f8eedb" />
            <stop offset="1" stopColor="#ecdcbc" />
          </radialGradient>
          <pattern id={`grid-${uid}`} width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="#c9a96e" strokeOpacity="0.16" strokeWidth="1" />
          </pattern>
          <radialGradient id={`garden-${uid}`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#d9e3c2" />
            <stop offset="1" stopColor="#c3d1a4" stopOpacity="0.6" />
          </radialGradient>
        </defs>

        {/* parchment */}
        <rect width="600" height="400" fill={`url(#paper-${uid})`} />
        <rect width="600" height="400" fill={`url(#grid-${uid})`} />

        {/* unlabelled decorative roads */}
        <g fill="none" strokeLinecap="round">
          <path d="M-10 312C110 286 220 336 330 262S520 140 610 112" stroke="#d8bf8a" strokeWidth="16" />
          <path d="M-10 312C110 286 220 336 330 262S520 140 610 112" stroke="#fbf3e2" strokeWidth="10" />
          <path d="M150 -10C168 96 120 196 186 410" stroke="#dcc595" strokeWidth="10" />
          <path d="M150 -10C168 96 120 196 186 410" stroke="#fbf3e2" strokeWidth="5.5" />
          <path d="M392 410C402 330 448 280 470 196" stroke="#dcc595" strokeWidth="10" />
          <path d="M392 410C402 330 448 280 470 196" stroke="#fbf3e2" strokeWidth="5.5" />
          <path d="M-10 312C110 286 220 336 330 262S520 140 610 112" stroke="#c9a96e" strokeWidth="1" strokeDasharray="7 9" opacity="0.7" />
        </g>

        {/* garden plot at the venue with a small pavilion */}
        <ellipse cx={ROUTE_END.x + 6} cy={ROUTE_END.y + 4} rx="78" ry="44" fill={`url(#garden-${uid})`} />
        <ellipse cx={ROUTE_END.x + 6} cy={ROUTE_END.y + 4} rx="78" ry="44" fill="none" stroke="#9fb47e" strokeWidth="1.2" strokeDasharray="3 5" />
        <g transform={`translate(${ROUTE_END.x + 46} ${ROUTE_END.y - 6})`} fill="#fffaf2" stroke="#b88632" strokeWidth="1.4">
          <path d="M-16 18H16V22H-16Z" />
          <path d="M-13 18V2M-5 18V2M5 18V2M13 18V2" fill="none" />
          <path d="M-17 2H17L0 -14Z" />
          <circle cx="0" cy="-16" r="2" fill="#d4af70" />
        </g>

        {TREES.map(([x, y, s]) => (
          <Tree key={`${x}-${y}`} x={x} y={y} s={s} />
        ))}

        {/* compass rose */}
        <g transform="translate(548 352)" stroke="#b88632" fill="none" strokeWidth="1.1" opacity="0.85">
          <circle r="19" />
          <path d="M0 -24L4 0L0 24L-4 0Z" fill="#d4af70" fillOpacity="0.5" />
          <path d="M-24 0L0 4L24 0L0 -4Z" fill="#d4af70" fillOpacity="0.25" />
          <path d="M0 -30v-4" />
        </g>

        <AnimatedMapRoute play={inView} instant={reduce} />

        {/* venue label under the pin */}
        <motion.g
          initial={{ opacity: reduce ? 1 : 0 }}
          animate={{ opacity: inView || reduce ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : PIN_DELAY + 0.35 }}
        >
          <rect x={ROUTE_END.x - 50} y={ROUTE_END.y + 14} width="100" height="22" rx="11" fill="#fffaf2" stroke="#d4af70" />
          <text x={ROUTE_END.x} y={ROUTE_END.y + 29.5} textAnchor="middle" fontFamily="'Playfair Display', Georgia, serif" fontSize="12" fontWeight="600" fill="#6e1f2f">
            {venueName}
          </text>
        </motion.g>

        {/* roses in two corners */}
        <MiniRose x={36} y={36} r={10} />
        <MiniRose x={566} y={36} r={8} rotate={40} />
        <MiniRose x={34} y={368} r={8} rotate={-30} />

        {/* double champagne-gold border */}
        <rect x="8" y="8" width="584" height="384" rx="14" fill="none" stroke="#d4af70" strokeWidth="2" />
        <rect x="15" y="15" width="570" height="370" rx="10" fill="none" stroke="#b88632" strokeOpacity="0.5" strokeWidth="1" />
      </svg>

      {/* Destination pin: a separate link to the same confirmed URL, with a comfortable hit area */}
      <motion.a
        className="loc-pin"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${venueName} on Google Maps`}
        style={{ left: `${(ROUTE_END.x / 600) * 100}%`, top: `${(ROUTE_END.y / 400) * 100}%` }}
        initial={reduce ? false : { y: -70, opacity: 0 }}
        animate={inView || reduce ? { y: 0, opacity: 1 } : { y: -70, opacity: 0 }}
        transition={reduce ? { duration: 0 } : { delay: PIN_DELAY, type: 'spring', stiffness: 380, damping: 15 }}
      >
        <motion.span
          className="loc-pin__glow"
          initial={{ opacity: 0, scale: 0.4 }}
          animate={inView || reduce ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 }}
          transition={{ duration: reduce ? 0 : 0.7, delay: reduce ? 0 : PIN_DELAY + 0.3 }}
        />
        <svg className="loc-pin__icon" viewBox="0 0 40 52" aria-hidden="true">
          <defs>
            <linearGradient id={`pin-${uid}`} x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#8c2a40" />
              <stop offset="1" stopColor="#4a1220" />
            </linearGradient>
          </defs>
          <path d="M20 51C20 51 3 31 3 19A17 17 0 0137 19C37 31 20 51 20 51Z" fill={`url(#pin-${uid})`} stroke="#d4af70" strokeWidth="2" />
          <circle cx="20" cy="19" r="7.5" fill="#fffaf2" stroke="#d4af70" strokeWidth="1.6" />
          <path d="M20 14.5c1.6 2 2.3 3.6 0 7-2.3-3.4-1.6-5 0-7z" fill="#d4af70" />
          <path d="M11 11A11 11 0 0120 7" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </svg>
      </motion.a>
    </motion.div>
  );
}
