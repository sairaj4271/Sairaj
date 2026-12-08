import type { ReactNode } from 'react';
import { GoldCorner } from './GoldCorner';

interface GoldFrameProps {
  children: ReactNode;
  className?: string;
  /** Size of the filigree corners in px. */
  cornerSize?: number;
}

/** Ivory card with a double gold border and filigree corners. */
export function GoldFrame({ children, className, cornerSize = 48 }: GoldFrameProps) {
  return (
    <div className={`gold-frame ${className ?? ''}`}>
      <div className="gold-frame__inner">
        <GoldCorner position="tl" size={cornerSize} />
        <GoldCorner position="tr" size={cornerSize} />
        <GoldCorner position="bl" size={cornerSize} />
        <GoldCorner position="br" size={cornerSize} />
        {children}
      </div>
    </div>
  );
}
