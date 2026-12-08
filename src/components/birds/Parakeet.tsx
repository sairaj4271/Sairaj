import { useId } from 'react';
import './birds.css';

interface ParakeetProps {
  /** Wing-beat cycle in seconds (slight variation between birds looks natural). */
  flap?: number;
  /** Rose-and-black neck ring (adult males). */
  ringed?: boolean;
  /** Carry a small golden invitation card on a ribbon from the beak. */
  carrying?: boolean;
}

/** Primary flight feathers fanning from the wrist (near wing), long to short. */
const PRIMARIES = [
  'M70 30C56 14 40 4 18 0C34 10 46 20 58 34Z',
  'M74 33C62 16 48 6 28 2C42 13 52 23 62 36Z',
  'M78 35C68 20 56 10 38 6C50 16 58 26 66 38Z',
  'M82 37C74 24 64 15 49 11C59 20 65 29 71 40Z',
  'M86 39C80 28 72 20 60 16C68 24 72 32 76 41Z',
];

/**
 * Rose-ringed parakeet (Psittacula krameri) in flight, side view facing right.
 * viewBox 200x100. Wings beat via CSS (birds.css). Shared by every bird appearance.
 */
export function Parakeet({ flap = 0.2, ringed = true, carrying = false }: ParakeetProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const g = (n: string) => `pk-${n}-${id}`;

  const wing = (variant: 'near' | 'far') => (
    <g className={`parakeet__wing parakeet__wing--${variant}`}>
      {/* coverts (inner wing) */}
      <path
        d="M112 46C104 30 92 22 78 20C70 22 66 28 66 34C78 38 92 44 104 50Z"
        fill={variant === 'near' ? `url(#${g('covert')})` : '#2f6d23'}
      />
      {/* primaries */}
      {PRIMARIES.map((d, i) => (
        <path
          key={i}
          d={d}
          transform="translate(22 8)"
          fill={variant === 'near' ? `url(#${g('primary')})` : '#2a5f20'}
          stroke={variant === 'near' ? '#2b6a20' : 'none'}
          strokeWidth="0.6"
        />
      ))}
      {variant === 'near' && (
        <path d="M84 24C92 28 100 34 106 42M76 28C86 32 96 38 104 46" stroke="#3f8a2c" strokeWidth="0.8" fill="none" opacity="0.8" />
      )}
    </g>
  );

  return (
    <svg className="parakeet" viewBox="0 0 200 100" aria-hidden="true" style={{ ['--flap' as string]: `${flap}s` }}>
      <defs>
        <linearGradient id={g('body')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a9a2a" />
          <stop offset="0.5" stopColor="#6cc23e" />
          <stop offset="1" stopColor="#b8e07a" />
        </linearGradient>
        <linearGradient id={g('tail')} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#55aa30" />
          <stop offset="0.55" stopColor="#3f9a74" />
          <stop offset="1" stopColor="#6aa7c2" />
        </linearGradient>
        <linearGradient id={g('covert')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7cc84a" />
          <stop offset="1" stopColor="#3f8f2a" />
        </linearGradient>
        <linearGradient id={g('primary')} x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#4c9e2e" />
          <stop offset="0.7" stopColor="#2f7a26" />
          <stop offset="1" stopColor="#24527a" />
        </linearGradient>
        <linearGradient id={g('card')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7e6b0" />
          <stop offset="0.5" stopColor="#d4af70" />
          <stop offset="1" stopColor="#a87a2c" />
        </linearGradient>
        <radialGradient id={g('head')} cx="0.62" cy="0.38" r="0.7">
          <stop offset="0" stopColor="#94d85e" />
          <stop offset="1" stopColor="#4c9a2c" />
        </radialGradient>
      </defs>

      {wing('far')}

      {/* Long graduated tail: two central streamers plus shorter outer feathers */}
      <path d="M70 56C50 60 26 68 2 82C26 72 50 66 72 63Z" fill={`url(#${g('tail')})`} />
      <path d="M70 58C52 64 32 74 10 90C32 78 52 70 72 65Z" fill="#3e9168" opacity="0.85" />
      <path d="M72 55C58 57 44 61 30 67C46 63 60 61 74 61Z" fill="#5fae3a" />
      <path d="M68 59C48 66 28 76 6 86" stroke="#2f6f4e" strokeWidth="0.7" fill="none" opacity="0.7" />

      {/* Body */}
      <path d="M68 54C78 40 108 36 128 41C141 44 145 54 136 61C122 70 88 70 70 62Z" fill={`url(#${g('body')})`} />
      <path d="M78 64C94 70 116 70 132 63" stroke="#a5d76a" strokeWidth="1.4" fill="none" opacity="0.8" />
      {/* feather scaling on the breast */}
      <path d="M100 58q3 3 6 0M108 60q3 3 6 0M116 59q3 3 6 0M104 64q3 3 6 0M112 65q3 3 6 0" stroke="#8fca58" strokeWidth="0.9" fill="none" opacity="0.8" />

      {/* Head with blue-grey nape */}
      <circle cx="141" cy="44" r="14.5" fill={`url(#${g('head')})`} />
      <path d="M129 37C134 32 141 31 146 32" stroke="#9bbfd0" strokeWidth="3" fill="none" opacity="0.75" strokeLinecap="round" />

      {/* Hooked red beak */}
      <path d="M151 38C163 35 170 43 166 54C163 49 158 47 152 48Z" fill="#d42a2e" />
      <path d="M151 38C158 37 163 40 165 45" stroke="#ff6a5c" strokeWidth="1.2" fill="none" opacity="0.7" />
      <path d="M152 48C157 49 161 51 163 55C157 55 154 53 151 51Z" fill="#7d1418" />

      {/* Eye with pale ring */}
      <circle cx="145" cy="41" r="3.4" fill="#f3e6b6" />
      <circle cx="145.4" cy="41" r="2.1" fill="#111" />
      <circle cx="146" cy="40.3" r="0.7" fill="#fff" />

      {/* Neck ring: black chin stripe flowing into a rose collar (males) */}
      {ringed && (
        <>
          <path d="M150 53C145 61 134 63 126 56" stroke="#141414" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M148 50C143 57 135 58.5 128 53" stroke="#f08aa6" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </>
      )}

      {wing('near')}

      {/* Golden invitation card on a wine ribbon, held in the beak; sways gently in flight */}
      {carrying && (
        <g className="parakeet__card">
          <path d="M160 52C158 60 157 66 158 72" stroke="#6e1f2f" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <rect x="143" y="71" width="30" height="21" rx="2.5" fill={`url(#${g('card')})`} stroke="#8a6424" strokeWidth="0.9" />
          <rect x="146" y="74" width="24" height="15" rx="1.5" fill="none" stroke="#fffaf2" strokeOpacity="0.7" strokeWidth="0.7" />
          <path d="M143.5 72L158 82L172.5 72" fill="none" stroke="#8a6424" strokeWidth="0.8" />
          <circle cx="158" cy="82" r="2.6" fill="#6e1f2f" />
        </g>
      )}
    </svg>
  );
}
