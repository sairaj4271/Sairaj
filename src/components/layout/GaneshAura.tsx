import { useId } from 'react';
import { motion, type Variants } from 'framer-motion';

const PETALS = Array.from({ length: 16 }, (_, i) => i * 22.5);
const INNER = Array.from({ length: 16 }, (_, i) => i * 22.5 + 11.25);
const SCALLOPS = Array.from({ length: 24 }, (_, i) => i * 15);

/** Slow, subtle reveal for the fine gold detailing. */
const reveal: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  show: { opacity: 1, scale: 1, transition: { duration: 2.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] } },
};

/**
 * Background layers for the loading-screen Ganesh emblem (the artwork itself is untouched):
 * a thin temple-style arch behind the halo, and a symmetrical antique-gold mandala inside
 * the existing dotted ring. Pass `fade` so the layers dissolve with the loader on exit.
 */
export function GaneshAura({ fade }: { fade: Variants }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gold = `aura-gold-${id}`;
  const emboss = `aura-emboss-${id}`;

  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#9a7428" />
            <stop offset="0.35" stopColor="#e8cd8c" />
            <stop offset="0.55" stopColor="#b88632" />
            <stop offset="0.8" stopColor="#f0d99a" />
            <stop offset="1" stopColor="#8a6424" />
          </linearGradient>
          {/* very soft emboss: light edge up-left, shadow down-right */}
          <filter id={emboss} x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0.6" dy="0.8" stdDeviation="0.5" floodColor="#6e4e1a" floodOpacity="0.35" />
            <feDropShadow dx="-0.4" dy="-0.4" stdDeviation="0.3" floodColor="#fffaf0" floodOpacity="0.8" />
          </filter>
        </defs>
      </svg>

      {/* Temple-inspired arch behind the halo */}
      <motion.div className="aura-arch" variants={fade} aria-hidden="true">
        <motion.svg viewBox="0 0 186 222" variants={reveal}>
          <g fill="none" stroke={`url(#${gold})`} strokeLinecap="round" filter={`url(#${emboss})`}>
            <path
              d="M12 222V116C12 74 46 44 80 26Q93 18 93 10Q93 18 106 26C140 44 174 74 174 116V222"
              strokeWidth="1.4"
            />
            <path
              d="M20 222V118C20 80 52 52 84 35Q93 29 93 22Q93 29 102 35C134 52 166 80 166 118V222"
              strokeWidth="0.7"
              strokeOpacity="0.7"
            />
            {/* pillar capitals and bases */}
            <path d="M6 116H26M160 116H180M6 214H26M160 214H180" strokeWidth="1.2" />
            <path d="M9 110H23M163 110H177" strokeWidth="0.8" strokeOpacity="0.7" />
          </g>
          {/* kalasha finial */}
          <g fill={`url(#${gold})`} filter={`url(#${emboss})`}>
            <ellipse cx="93" cy="7.5" rx="4" ry="3" />
            <path d="M93 0L95 5H91Z" />
          </g>
        </motion.svg>
      </motion.div>

      {/* Mandala inside the dotted ring */}
      <motion.div className="aura-mandala" variants={fade} aria-hidden="true">
        <motion.svg viewBox="0 0 170 170" variants={reveal}>
          <g fill="none" stroke={`url(#${gold})`} filter={`url(#${emboss})`}>
            <circle cx="85" cy="85" r="76" strokeWidth="0.8" />
            <circle cx="85" cy="85" r="72" strokeWidth="1.4" strokeDasharray="0 4.7" strokeLinecap="round" />
            {PETALS.map((a) => (
              <path
                key={a}
                d="M85 15C90.5 22 91.5 30 85 38C78.5 30 79.5 22 85 15Z"
                transform={`rotate(${a} 85 85)`}
                strokeWidth="0.8"
                fill="#e8cd8c"
                fillOpacity="0.18"
              />
            ))}
            {INNER.map((a) => (
              <path key={a} d="M85 30C88 34 88 38 85 42C82 38 82 34 85 30Z" transform={`rotate(${a} 85 85)`} strokeWidth="0.6" />
            ))}
            <circle cx="85" cy="85" r="46" strokeWidth="0.7" />
            {SCALLOPS.map((a) => (
              <path key={a} d="M85 39Q88.2 42.5 91.1 39.2" transform={`rotate(${a} 85 85)`} strokeWidth="0.6" />
            ))}
          </g>
        </motion.svg>
      </motion.div>
    </>
  );
}

/** Small refined gold lotus, centred beneath Ganesha. */
export function GoldLotus({ fade }: { fade: Variants }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <motion.div className="aura-lotus" variants={fade} aria-hidden="true">
      <motion.svg viewBox="0 0 48 20" variants={reveal}>
        <defs>
          <linearGradient id={`lotus-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3dea3" />
            <stop offset="1" stopColor="#a87a2c" />
          </linearGradient>
        </defs>
        <g fill={`url(#lotus-${id})`} stroke="#8a6424" strokeWidth="0.5" strokeOpacity="0.7">
          <path d="M24 2C27.5 6 28 11 24 16C20 11 20.5 6 24 2Z" />
          <path d="M24 16C21 11.5 16.5 8.5 11 8C13 12.5 17.5 15.5 24 16Z" />
          <path d="M24 16C27 11.5 31.5 8.5 37 8C35 12.5 30.5 15.5 24 16Z" />
          <path d="M24 16C18 14 10 13.5 4 15C9.5 17.8 17 18 24 16Z" />
          <path d="M24 16C30 14 38 13.5 44 15C38.5 17.8 31 18 24 16Z" />
        </g>
        <path d="M8 19H40" stroke="#b88632" strokeWidth="0.7" strokeLinecap="round" opacity="0.7" />
      </motion.svg>
    </motion.div>
  );
}
