import type { ReactNode } from 'react';

interface OrnamentDividerProps {
  /** Optional centre content (e.g. "&"). Defaults to a gold lotus-diamond motif. */
  children?: ReactNode;
  className?: string;
}

/** Horizontal gold rule with a centred motif. */
export function OrnamentDivider({ children, className }: OrnamentDividerProps) {
  return (
    <div className={`ornament-divider ${className ?? ''}`} role="presentation">
      <span className="ornament-divider__line" />
      <span className="ornament-divider__center">
        {children ?? (
          <svg width="28" height="14" viewBox="0 0 28 14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1}>
            <path d="M14 1 L19 7 L14 13 L9 7 Z" fill="currentColor" fillOpacity={0.25} />
            <path d="M1 7 H8 M20 7 H27" />
            <circle cx="4" cy="7" r="1" fill="currentColor" />
            <circle cx="24" cy="7" r="1" fill="currentColor" />
          </svg>
        )}
      </span>
      <span className="ornament-divider__line" />
    </div>
  );
}
