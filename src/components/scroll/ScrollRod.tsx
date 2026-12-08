interface ScrollRodProps {
  /** Show rolled-up parchment wrapped around the rod. */
  rolled?: boolean;
  className?: string;
}

/** Metallic gold scroll rod with ornamental end caps (pure CSS, see GoldenScroll.css). */
export function ScrollRod({ rolled = false, className }: ScrollRodProps) {
  return (
    <div className={`scroll-rod ${rolled ? 'scroll-rod--rolled' : ''} ${className ?? ''}`} aria-hidden="true">
      {rolled && <span className="scroll-rod__paper" />}
      <span className="scroll-rod__bar" />
      <span className="scroll-rod__cap scroll-rod__cap--left" />
      <span className="scroll-rod__cap scroll-rod__cap--right" />
    </div>
  );
}
