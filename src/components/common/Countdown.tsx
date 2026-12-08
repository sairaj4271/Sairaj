import { Fragment } from 'react';
import { useCountdown } from '@/hooks/useCountdown';

interface CountdownProps {
  /** ISO date-time with offset to count down to. */
  target: string;
  /** Shown once the target time has been reached. */
  doneLabel?: string;
  className?: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Single-line live countdown: 83 DAYS · 05 HRS · 11 MIN · 58 SEC. */
export function Countdown({ target, doneLabel = 'The wedding day is here', className }: CountdownProps) {
  const { days, hours, minutes, seconds, done } = useCountdown(target);

  if (done) {
    return <p className={`countdown countdown--done ${className ?? ''}`}>{doneLabel}</p>;
  }

  const units = [
    { value: String(days), label: 'Days' },
    { value: pad(hours), label: 'Hrs' },
    { value: pad(minutes), label: 'Min' },
    { value: pad(seconds), label: 'Sec' },
  ];

  return (
    <p
      className={`countdown ${className ?? ''}`}
      role="timer"
      aria-label={`${days} days, ${hours} hours, ${minutes} minutes and ${seconds} seconds to go`}
    >
      {units.map((u, i) => (
        <Fragment key={u.label}>
          {i > 0 && (
            <span className="countdown__sep" aria-hidden="true">
              ·
            </span>
          )}
          <span className="countdown__unit" aria-hidden="true">
            <span className="countdown__value">{u.value}</span>
            <span className="countdown__label">{u.label}</span>
          </span>
        </Fragment>
      ))}
    </p>
  );
}
