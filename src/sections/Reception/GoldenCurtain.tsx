import { useEffect, useId } from 'react';
import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion';

interface GoldenCurtainProps {
  /** Start opening when true (stays open afterwards). */
  open: boolean;
  /** Reduced-motion visitors get a short, simple opening. */
  reduce: boolean;
  /** Opening time in seconds (full motion). */
  duration?: number;
}

/*
 * Each curtain is drawn in a 750x1000 box (half of the 3:2 stage), as a set of silk folds.
 * Every fold is a band between two curved boundaries; as the curtain opens the boundaries
 * bunch towards the outer edge, pinch in at the tie-back and flare below it, and the hem
 * trails slightly behind the top, like heavy fabric.
 */
const W = 750;
const H = 1000;
const FOLDS = 11;
const ROWS = 24;
const TIE = 0.6; // tie-back height (fraction of H)
const SILK_EASE = [0.42, 0.06, 0.24, 1] as const;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Open-state inner edge: narrows to the tie-back, flares out below it. */
function drapeEdge(t: number): number {
  return t <= TIE ? lerp(0.25 * W, 0.105 * W, smooth(t / TIE)) : lerp(0.105 * W, 0.2 * W, smooth((t - TIE) / (1 - TIE)));
}

/** Inner-edge x at height fraction t for overall progress p (0 closed → 1 open). */
function innerEdge(p: number, t: number): number {
  // lower fabric lags behind the top (weight), then catches up
  const local = smooth(clamp01(p * 1.18 - t * 0.18));
  // gentle swing while moving
  const swing = Math.sin(local * Math.PI) * 14 * t;
  return lerp(W, drapeEdge(t), local) + swing;
}

/** x of fold boundary i at height fraction t. */
function foldX(i: number, p: number, t: number): number {
  const edge = innerEdge(p, t);
  const u = i / FOLDS;
  // soft waviness of the fabric, strongest when closed
  const wave = Math.sin(t * Math.PI * 1.4 + i * 1.7) * (6 + 6 * (1 - p)) * (i === 0 || i === FOLDS ? 0 : 1);
  return Math.max(0, Math.min(edge, edge * u + wave));
}

const ys = Array.from({ length: ROWS + 1 }, (_, k) => k / ROWS);
const fmt = (n: number) => n.toFixed(1);

function bandPath(i: number, p: number): string {
  const left = ys.map((t) => `${fmt(foldX(i, p, t))} ${fmt(t * H)}`);
  const right = ys.map((t) => `${fmt(foldX(i + 1, p, t))} ${fmt(t * H)}`).reverse();
  return `M${left.join('L')}L${right.join('L')}Z`;
}

function edgeLine(p: number, inset: number): string {
  return 'M' + ys.map((t) => `${fmt(innerEdge(p, t) - inset)} ${fmt(t * H)}`).join('L');
}

function shadowPath(p: number): string {
  const edge = ys.map((t) => `${fmt(innerEdge(p, t))} ${fmt(t * H)}`);
  const outer = ys.map((t) => `${fmt(Math.min(W, innerEdge(p, t) + 46))} ${fmt(t * H)}`).reverse();
  return `M${edge.join('L')}L${outer.join('L')}Z`;
}

function hemLine(p: number): string {
  return `M0 ${H - 9}L${fmt(innerEdge(p, 1) - 2)} ${H - 9}`;
}

function Fold({ i, progress, fill }: { i: number; progress: MotionValue<number>; fill: string }) {
  const d = useTransform(progress, (p) => bandPath(i, p));
  return <motion.path d={d} fill={fill} />;
}

/** One curtain panel (left orientation; the right one is mirrored). */
function Panel({ progress, uid, mirrored }: { progress: MotionValue<number>; uid: string; mirrored?: boolean }) {
  const border = useTransform(progress, (p) => edgeLine(p, 20));
  const borderInner = useTransform(progress, (p) => edgeLine(p, 34));
  const borderEdge = useTransform(progress, (p) => edgeLine(p, 6));
  const shadow = useTransform(progress, (p) => shadowPath(p));
  const hem = useTransform(progress, (p) => hemLine(p));
  const fills = [`url(#silk-a-${uid})`, `url(#silk-b-${uid})`, `url(#silk-c-${uid})`];

  return (
    <svg
      className={`curtain__panel ${mirrored ? 'curtain__panel--right' : 'curtain__panel--left'}`}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* soft shadow the fabric casts onto the stage */}
      <motion.path d={shadow} fill={`url(#shade-${uid})`} />
      {Array.from({ length: FOLDS }, (_, i) => (
        <Fold key={i} i={i} progress={progress} fill={fills[i % 3]} />
      ))}
      {/* embroidered border following the curved meeting edge */}
      <motion.path d={border} fill="none" stroke="#c99a48" strokeWidth={30} strokeLinejoin="round" />
      <motion.path d={border} fill="none" stroke="#7a521a" strokeWidth={9} strokeLinecap="round" strokeDasharray="0 28" />
      <motion.path d={border} fill="none" stroke="#f6e3a8" strokeWidth={4} strokeLinecap="round" strokeDasharray="0 28" strokeDashoffset={-14} />
      <motion.path d={borderInner} fill="none" stroke="#8a6424" strokeWidth={2.5} />
      <motion.path d={borderEdge} fill="none" stroke="#f4dea0" strokeWidth={3} />
      {/* gold fringe along the hem */}
      <motion.path d={hem} fill="none" stroke="#b88632" strokeWidth={18} strokeDasharray="2.5 4" />
      <motion.path d={hem} fill="none" stroke="#8a6424" strokeWidth={3} transform="translate(0 -9)" />
    </svg>
  );
}

/**
 * Two champagne-gold silk curtains meeting at the centre. When `open` becomes true they draw
 * apart over `duration` seconds into tied-back drapes at the edges of the stage.
 */
export function GoldenCurtain({ open, reduce, duration = 3.6 }: GoldenCurtainProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const progress = useMotionValue(0);

  useEffect(() => {
    if (!open) return;
    const controls = animate(progress, 1, { duration: reduce ? 0.7 : duration, ease: SILK_EASE });
    return () => controls.stop();
  }, [open, reduce, duration, progress]);

  const tieOpacity = useTransform(progress, [0.78, 0.95], [0, 1]);

  return (
    <div className="curtain" aria-hidden="true">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          {/* Each fold is lit like a rounded ridge of silk: shadowed edges, satin highlight. */}
          <linearGradient id={`silk-a-${uid}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#9c7230" />
            <stop offset="0.38" stopColor="#f3dda2" />
            <stop offset="0.52" stopColor="#fff3cf" />
            <stop offset="0.72" stopColor="#d9b46a" />
            <stop offset="1" stopColor="#8f6627" />
          </linearGradient>
          <linearGradient id={`silk-b-${uid}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#8a6122" />
            <stop offset="0.3" stopColor="#d8b56c" />
            <stop offset="0.6" stopColor="#f6e4b2" />
            <stop offset="0.85" stopColor="#c99d52" />
            <stop offset="1" stopColor="#80591f" />
          </linearGradient>
          <linearGradient id={`silk-c-${uid}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#a17635" />
            <stop offset="0.45" stopColor="#e9cd8c" />
            <stop offset="0.62" stopColor="#fbecc4" />
            <stop offset="1" stopColor="#94692a" />
          </linearGradient>
          <linearGradient id={`shade-${uid}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#3a240c" stopOpacity="0.45" />
            <stop offset="1" stopColor="#3a240c" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <span className="curtain__rod" />
      <Panel progress={progress} uid={uid} />
      <Panel progress={progress} uid={uid} mirrored />

      <motion.span className="curtain__tieback curtain__tieback--left" style={{ opacity: tieOpacity }} />
      <motion.span className="curtain__tieback curtain__tieback--right" style={{ opacity: tieOpacity }} />
    </div>
  );
}
