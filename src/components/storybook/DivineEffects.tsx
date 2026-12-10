import { useMemo, type CSSProperties } from 'react';
import { opening } from './tour';
import { useReducedMotion } from 'framer-motion';

/** Small seeded PRNG: the same natural-looking scatter on every render. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

type PetalKind = 'rose' | 'marigold' | 'jasmine' | 'lotus';
const PETAL_KINDS: PetalKind[] = ['rose', 'rose', 'marigold', 'jasmine', 'rose', 'lotus', 'marigold'];

/** One petal shape per flower (SVG, drawn in a 20 × 26 box). */
function PetalShape({ kind, tone }: { kind: PetalKind; tone: number }) {
  if (kind === 'marigold') {
    const fill = tone > 0.5 ? '#f2a325' : '#e9861c';
    return <path d="M10 2c5 3 7 9 5 15-2 5-8 6-10 1-3-6-1-13 5-16Z" fill={fill} />;
  }
  if (kind === 'jasmine') {
    return (
      <>
        <path d="M10 1c4 5 5 12 0 24C5 13 6 6 10 1Z" fill="#fffaf0" />
        <path d="M10 5q1 9 0 17" stroke="rgba(214,190,140,0.55)" strokeWidth="0.8" fill="none" />
      </>
    );
  }
  if (kind === 'lotus') {
    return <path d="M10 1c6 6 7 15 0 24C3 16 4 7 10 1Z" fill={tone > 0.5 ? '#f4b7c2' : '#eea0b0'} />;
  }
  const fill = ['#c2273d', '#d9475b', '#a81d33', '#e3707f'][Math.floor(tone * 4)];
  return (
    <>
      <path d="M10 1C17 6 19 15 10 25 1 15 3 6 10 1Z" fill={fill} />
      <path d="M10 4q1 10 0 18" stroke="rgba(255,255,255,0.3)" strokeWidth="0.8" fill="none" />
    </>
  );
}

interface Petal {
  kind: PetalKind;
  tone: number;
  left: number;
  size: number;
  fall: number;
  delay: number;
  sway: number;
  swayDur: number;
  spin: number;
  tumble: number;
}

function makePetals(count: number, seed: number, burst: boolean): Petal[] {
  const r = seeded(seed);
  return Array.from({ length: count }, () => ({
    kind: PETAL_KINDS[Math.floor(r() * PETAL_KINDS.length)],
    tone: r(),
    left: burst ? 20 + r() * 60 : r() * 100,
    size: 9 + r() * 13,
    // the burst belongs to the reveal and keeps pace with it (1.3x); the gentle drift does not
    fall: burst ? opening(3.6 + r() * 3.4) : 11 + r() * 9,
    delay: burst ? opening(r() * 1.6) : -r() * 18,
    sway: (12 + r() * 36) * (r() > 0.5 ? 1 : -1),
    swayDur: 1.6 + r() * 2.2,
    spin: (180 + r() * 540) * (r() > 0.5 ? 1 : -1),
    tumble: 1.4 + r() * 2.4,
  }));
}

function Petals({ petals, className }: { petals: Petal[]; className: string }) {
  return (
    <div className={className} aria-hidden="true">
      {petals.map((p, i) => (
        <span
          key={i}
          className="sb-petal"
          style={
            {
              left: `${p.left}%`,
              '--fall': `${p.fall}s`,
              '--delay': `${p.delay}s`,
              '--sway': `${p.sway}px`,
              '--sway-dur': `${p.swayDur}s`,
              '--spin': `${p.spin}deg`,
              '--tumble': `${p.tumble}s`,
            } as CSSProperties
          }
        >
          <span className="sb-petal__sway">
            <svg className="sb-petal__shape" width={p.size} height={p.size * 1.3} viewBox="0 0 20 26">
              <PetalShape kind={p.kind} tone={p.tone} />
            </svg>
          </span>
        </span>
      ))}
    </div>
  );
}

/**
 * The divine reveal, played over the open book: golden light pours from the spine with an aura
 * and slowly turning rays, sparks rise, and a shower of rose, marigold, jasmine and lotus petals
 * falls, each petal with its own size, speed, sway and tumble. It then settles into a gentle,
 * sparse petal fall. Rendered for everyone; motion is removed for reduced-motion visitors.
 */
export function DivineEffects({ active }: { active: boolean }) {
  const reduce = useReducedMotion();
  const small = typeof window !== 'undefined' && window.innerWidth < 640;
  const burst = useMemo(() => makePetals(small ? 18 : 30, 7, true), [small]);
  const gentle = useMemo(() => makePetals(small ? 5 : 9, 19, false), [small]);
  const sparks = useMemo(() => {
    const r = seeded(3);
    return Array.from({ length: small ? 14 : 24 }, () => ({
      y: 8 + r() * 84,
      dx: (r() - 0.3) * 160,
      dy: -40 - r() * 120,
      size: 2 + r() * 3,
      delay: opening(0.2 + r() * 1.8),
      dur: opening(1.8 + r() * 1.6),
    }));
  }, [small]);

  if (!active) return null;

  return (
    <div className={`sb-divine-fx ${reduce ? 'is-still' : ''}`} aria-hidden="true">
      <div className="sb-divine-fx__beam" />
      <div className="sb-divine-fx__aura" />
      <div className="sb-divine-fx__rays" />
      {!reduce && (
        <div className="sb-divine-fx__sparks">
          {sparks.map((s, i) => (
            <span
              key={i}
              style={
                {
                  top: `${s.y}%`,
                  width: s.size,
                  height: s.size,
                  '--dx': `${s.dx}px`,
                  '--dy': `${s.dy}px`,
                  animationDelay: `${s.delay}s`,
                  animationDuration: `${s.dur}s`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
      {!reduce && <Petals petals={burst} className="sb-petals sb-petals--burst" />}
      {!reduce && <Petals petals={gentle} className="sb-petals sb-petals--gentle" />}
    </div>
  );
}
