import { useId, type CSSProperties } from 'react';
// AI-restored (Real-ESRGAN x4) from the original artwork; master: reception-stage-master.webp
import stage675 from '@/assets/images/reception-stage-675.webp';
import stage960 from '@/assets/images/reception-stage-960.webp';
import stage1350 from '@/assets/images/reception-stage-1350.webp';
import stage1920 from '@/assets/images/reception-stage-1920.webp';
import stage2700 from '@/assets/images/reception-stage-2700.webp';

const STAGE_SRCSET = [
  `${stage675} 675w`,
  `${stage960} 960w`,
  `${stage1350} 1350w`,
  `${stage1920} 1920w`,
  `${stage2700} 2700w`,
].join(', ');

/*
 * All overlay positions are percentages of the 675x450 stage photo, so they stay
 * locked to the photo at every screen size (the scene keeps a fixed 3:2 ratio).
 */

/** Fairy bulbs along the floral canopy and down both pillars; they light up in sequence. */
const CANOPY_BULBS = Array.from({ length: 25 }, (_, i) => ({ x: 2 + i * 4, y: 16.5 + (i % 2 ? 1.2 : 0) }));
const PILLAR_BULBS = Array.from({ length: 9 }, (_, i) => 22 + i * 6.5).flatMap((y) => [
  { x: 3.5, y },
  { x: 96.5, y },
]);
const BULBS = [
  ...CANOPY_BULBS.map((b, i) => ({ ...b, d: i * 0.08 })),
  ...PILLAR_BULBS.map((b, i) => ({ ...b, d: 2 + i * 0.07 })),
];

/** Golden bells hanging from the canopy beam (x %, string length %, swing phase s). */
const BELLS = [
  { x: 19, len: 9, phase: 0 },
  { x: 35, len: 13, phase: 0.7 },
  { x: 51.3, len: 8, phase: 1.3 },
  { x: 68, len: 13, phase: 0.35 },
  { x: 83, len: 9, phase: 1 },
];

/** Hanging jasmine-and-marigold strands that sway (x %, length %, phase s). */
const STRANDS = [
  { x: 27.5, len: 16, phase: 0.2 },
  { x: 43, len: 20, phase: 1.1 },
  { x: 59.5, len: 20, phase: 0.6 },
  { x: 75.5, len: 16, phase: 1.5 },
];

/** Flames on the two brass kuthuvilakku lamps (finial + two tiers each side). */
const FLAMES = [
  { x: 15.7, y: 81.3, s: 1.1 },
  { x: 14.7, y: 86.4, s: 0.9 },
  { x: 16.7, y: 86.4, s: 0.9 },
  { x: 14.4, y: 90.4, s: 0.85 },
  { x: 17.3, y: 90.4, s: 0.85 },
  { x: 85.8, y: 81.3, s: 1.1 },
  { x: 84.6, y: 86.9, s: 0.9 },
  { x: 87.3, y: 86.9, s: 0.9 },
  { x: 84.3, y: 90.7, s: 0.85 },
  { x: 87.7, y: 90.7, s: 0.85 },
];

/** Gold sparkles (deterministic so they do not reshuffle on re-render). */
const SPARKLES = Array.from({ length: 30 }, (_, i) => {
  const r = (n: number) => {
    const v = Math.sin((i + 1) * n) * 10000;
    return v - Math.floor(v);
  };
  return { x: 4 + r(12.9) * 92, y: 8 + r(78.2) * 80, size: 2 + r(39.4) * 3, d: r(5.1) * 6, dur: 3 + r(93.7) * 3 };
});

const pos = (x: number, y: number, extra: CSSProperties = {}): CSSProperties => ({
  left: `${x}%`,
  top: `${y}%`,
  ...extra,
});

function Bell({ id }: { id: string }) {
  return (
    <svg className="scene-bell__svg" viewBox="0 0 20 24" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a6424" />
          <stop offset="0.35" stopColor="#f7e6b0" />
          <stop offset="0.6" stopColor="#d4af70" />
          <stop offset="1" stopColor="#7a5a1e" />
        </linearGradient>
      </defs>
      <circle cx="10" cy="2.5" r="2" fill={`url(#${id})`} />
      <path d="M10 4C5 4 4 9 4 13C4 16 2.5 17.5 1.5 19H18.5C17.5 17.5 16 16 16 13C16 9 15 4 10 4Z" fill={`url(#${id})`} />
      <rect x="1" y="18.6" width="18" height="2" rx="1" fill="#b88632" />
      <circle cx="10" cy="22" r="1.8" fill="#b88632" />
      <path d="M7 7C6 9 6 12 6.2 15" stroke="#fff7dc" strokeOpacity="0.7" strokeWidth="0.9" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Animated reception stage built on the supplied stage photo, shown at natural exposure
 * (no darkening overlays) and held still (no zoom, so it never blurs): canopy lights switching on in sequence,
 * swinging bells, swaying strands, flickering lamp flames and drifting gold sparkles. CSS-only animation
 * (transform/opacity), paused by the parent when off-screen.
 */
export function StageScene() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  return (
    <div className="scene">
      <div className="scene__camera">
        <img
          className="scene__photo"
          src={stage1350}
          srcSet={STAGE_SRCSET}
          sizes="(min-width: 1000px) 1350px, 140vw"
          alt="Reception stage with a rose canopy, hanging golden bells, carved pillars, Lord Rama and Sita artwork and two royal chairs"
          width={2700}
          height={1800}
          loading="lazy"
          decoding="async"
        />

        <div className="scene__fx" aria-hidden="true">
          {STRANDS.map((s) => (
            <span key={s.x} className="scene-strand" style={pos(s.x, 17, { height: `${s.len}%`, animationDelay: `-${s.phase}s` })} />
          ))}

          {BELLS.map((b, i) => (
            <span key={b.x} className="scene-bell" style={pos(b.x, 17.5, { height: `${b.len + 6}%`, animationDelay: `-${b.phase}s` })}>
              <span className="scene-bell__string" />
              <Bell id={`bell-${uid}-${i}`} />
            </span>
          ))}

          {BULBS.map((b, i) => (
            <span key={i} className="scene-bulb" style={pos(b.x, b.y, { '--d': `${b.d}s` } as CSSProperties)} />
          ))}

          {FLAMES.map((f, i) => (
            <span
              key={i}
              className="scene-flame"
              style={pos(f.x, f.y, { '--s': f.s, animationDelay: `-${(i * 0.37) % 1.3}s` } as CSSProperties)}
            >
              <span className="scene-flame__glow" />
              <span className="scene-flame__core" />
            </span>
          ))}

          {SPARKLES.map((s, i) => (
            <span
              key={i}
              className="scene-sparkle"
              style={pos(s.x, s.y, { width: s.size, height: s.size, animationDelay: `${s.d}s`, animationDuration: `${s.dur}s` })}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
