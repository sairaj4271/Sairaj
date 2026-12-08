import { useId } from 'react';
import { motion } from 'framer-motion';

/** Route from the decorative starting point to the venue (map coordinates, 600x400 box). */
export const ROUTE_START = { x: 92, y: 300 };
export const ROUTE_END = { x: 452, y: 160 };
const ROUTE_D = `M${ROUTE_START.x} ${ROUTE_START.y}C160 290 228 318 318 266S418 196 ${ROUTE_END.x} ${ROUTE_END.y}`;

/** Timeline (seconds after the map comes into view). */
export const ROUTE_TIMING = { start: 0.35, draw: 0.6, drawFor: 1.5 };

/**
 * Champagne-gold dotted route that draws itself from the start marker to the venue.
 * The dots are revealed through a mask whose stroke length animates, so the route keeps
 * its dotted look while it "travels". Plays once when `play` becomes true.
 */
export function AnimatedMapRoute({ play, instant }: { play: boolean; instant: boolean }) {
  const mask = `route-mask-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const shown = play || instant;

  return (
    <g>
      <defs>
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="400">
          <motion.path
            d={ROUTE_D}
            fill="none"
            stroke="#fff"
            strokeWidth={16}
            strokeLinecap="round"
            initial={{ pathLength: instant ? 1 : 0 }}
            animate={{ pathLength: shown ? 1 : 0 }}
            transition={{ duration: instant ? 0 : ROUTE_TIMING.drawFor, delay: instant ? 0 : ROUTE_TIMING.draw, ease: [0.45, 0.05, 0.3, 1] }}
          />
        </mask>
      </defs>

      {/* soft under-glow of the route */}
      <path d={ROUTE_D} fill="none" stroke="#f6e3a8" strokeWidth={9} strokeLinecap="round" opacity={0.55} mask={`url(#${mask})`} />
      {/* dotted champagne-gold route */}
      <path
        d={ROUTE_D}
        fill="none"
        stroke="#a87a2c"
        strokeWidth={4.2}
        strokeLinecap="round"
        strokeDasharray="0 11"
        mask={`url(#${mask})`}
      />

      {/* starting point */}
      <motion.g
        initial={{ scale: instant ? 1 : 0, opacity: instant ? 1 : 0 }}
        animate={shown ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
        transition={{ duration: instant ? 0 : 0.45, delay: instant ? 0 : ROUTE_TIMING.start, ease: [0.22, 1, 0.36, 1] }}
        style={{ originX: `${ROUTE_START.x}px`, originY: `${ROUTE_START.y}px`, transformBox: 'view-box' }}
      >
        <circle cx={ROUTE_START.x} cy={ROUTE_START.y} r={11} fill="#fffaf2" stroke="#b88632" strokeWidth={2.4} />
        <circle cx={ROUTE_START.x} cy={ROUTE_START.y} r={4.5} fill="#6e1f2f" />
      </motion.g>
    </g>
  );
}
