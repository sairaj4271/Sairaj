import { useEffect, useRef, useState, type ElementType } from 'react';
import { useReducedMotion } from 'framer-motion';

interface TypewriterTextProps {
  text: string;
  /** Element to render, e.g. 'p', 'h2', 'span'. */
  as?: ElementType;
  className?: string;
  /** Milliseconds per character. */
  speed?: number;
  /** Delay before typing begins, in ms (counted from when `start` becomes true). */
  startDelay?: number;
  /** Typing begins only when true, e.g. once the section is in view. */
  start?: boolean;
  /** Show a blinking gold caret while typing. */
  caret?: boolean;
  onDone?: () => void;
}

/**
 * Types `text` out character by character. Untyped characters are kept as
 * invisible "ghost" text so the layout never jumps. Screen readers get the
 * full text immediately; reduced-motion users see it instantly.
 */
export function TypewriterText({
  text,
  as: Tag = 'span',
  className,
  speed = 70,
  startDelay = 0,
  start = true,
  caret = true,
  onDone,
}: TypewriterTextProps) {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!start) return;
    if (reduce) {
      setCount(text.length);
      onDoneRef.current?.();
      return;
    }
    let i = 0;
    let interval: ReturnType<typeof setInterval> | undefined;
    const timeout = setTimeout(() => {
      interval = setInterval(() => {
        i += 1;
        setCount(i);
        if (i >= text.length) {
          clearInterval(interval);
          onDoneRef.current?.();
        }
      }, speed);
    }, startDelay);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [start, text, speed, startDelay, reduce]);

  const typing = start && count > 0 && count < text.length;
  // from the moment it is due to type until the last letter: the website tour waits for this
  const revealing = start && !reduce && count < text.length;

  return (
    <Tag className={`typewriter ${className ?? ''}`} data-revealing={revealing ? '' : undefined}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, count)}</span>
      {caret && typing && <span className="typewriter__caret" aria-hidden="true" />}
      <span className="typewriter__ghost" aria-hidden="true">
        {text.slice(count)}
      </span>
    </Tag>
  );
}
