/** Display parts of an ISO calendar date ("YYYY-MM-DD"), independent of the viewer's time zone. */
export function dateParts(isoDate: string) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...opts }).format(d);
  return {
    weekday: fmt({ weekday: 'long' }), // "Friday"
    day: fmt({ day: 'numeric' }), // "12"
    month: fmt({ month: 'long' }), // "February"
    year: fmt({ year: 'numeric' }), // "2027"
  };
}
