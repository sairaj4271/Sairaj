/**
 * Minimal RFC 5545 (iCalendar) builder for a single timed event.
 * Times are written as local wall-clock times with a TZID plus a matching
 * VTIMEZONE, so every calendar app shows the exact local time.
 */

export interface IcsEvent {
  uid: string;
  title: string;
  /** ISO with offset, e.g. "2027-02-12T03:00:00+05:30" (already in `timeZone` local time). */
  startsAt: string;
  /**
   * Optional end. When omitted, no DTEND is written: per RFC 5545 §3.6.1 the event
   * then starts at DTSTART with no fixed end (used for "6:00 PM onwards").
   */
  endsAt?: string;
  /** IANA zone, e.g. "Asia/Kolkata". */
  timeZone: string;
  location?: string;
  description?: string;
}

/** Fixed-offset VTIMEZONE blocks for the zones we use (India has no DST). */
const VTIMEZONES: Record<string, string[]> = {
  'Asia/Kolkata': [
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Kolkata',
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0530',
    'TZOFFSETTO:+0530',
    'TZNAME:IST',
    'END:STANDARD',
    'END:VTIMEZONE',
  ],
};

/** "2027-02-12T03:00:00+05:30" -> "20270212T030000" (local wall time). */
function toIcsLocal(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/.exec(iso);
  if (!m) throw new Error(`Invalid ISO date-time: ${iso}`);
  return `${m[1]}${m[2]}${m[3]}T${m[4]}${m[5]}${m[6]}`;
}

function toIcsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function escapeText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Fold lines longer than 75 octets (RFC 5545 §3.1). */
function fold(line: string): string {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = '';
  for (const ch of line) {
    const limit = parts.length === 0 ? 75 : 74; // continuation lines start with a space
    if (enc.encode(current + ch).length > limit) {
      parts.push(current);
      current = ch;
    } else {
      current += ch;
    }
  }
  parts.push(current);
  return parts.join('\r\n ');
}

export function buildIcs(event: IcsEvent, now: Date = new Date()): string {
  const tz = VTIMEZONES[event.timeZone];
  if (!tz) throw new Error(`No VTIMEZONE defined for ${event.timeZone}`);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kandala & Katari//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...tz,
    'BEGIN:VEVENT',
    `UID:${event.uid}`,
    `DTSTAMP:${toIcsUtc(now)}`,
    `DTSTART;TZID=${event.timeZone}:${toIcsLocal(event.startsAt)}`,
    ...(event.endsAt ? [`DTEND;TZID=${event.timeZone}:${toIcsLocal(event.endsAt)}`] : []),
    `SUMMARY:${escapeText(event.title)}`,
    ...(event.location ? [`LOCATION:${escapeText(event.location)}`] : []),
    ...(event.description ? [`DESCRIPTION:${escapeText(event.description)}`] : []),
    'STATUS:CONFIRMED',
    'TRANSP:OPAQUE',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

/** Trigger a browser download of the .ics file. */
export function downloadIcs(event: IcsEvent, filename: string): void {
  const blob = new Blob([buildIcs(event)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
