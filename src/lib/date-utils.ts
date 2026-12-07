type DateValue = Temporal.Instant | Temporal.PlainDate;

/** Calendar dates count from midnight UTC, matching how `YYYY-MM-DD` frontmatter dates are read */
function toInstant(value: DateValue) {
  return value instanceof Temporal.Instant ? value : value.toZonedDateTime("UTC").toInstant();
}

const relativeTimeFormatter = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

const RELATIVE_TIME_UNITS: { unit: Intl.RelativeTimeFormatUnit; ms: number }[] = [
  { unit: "year", ms: 365 * 24 * 60 * 60 * 1000 },
  { unit: "month", ms: 30 * 24 * 60 * 60 * 1000 },
  { unit: "week", ms: 7 * 24 * 60 * 60 * 1000 },
  { unit: "day", ms: 24 * 60 * 60 * 1000 },
  { unit: "hour", ms: 60 * 60 * 1000 },
  { unit: "minute", ms: 60 * 1000 },
];

/**
 * Format a date into a localized relative time string (e.g. "2 days ago")
 *
 * @param value The date to format
 * @returns A localized relative time string
 */
export function formatDateRelative(value: DateValue) {
  const diffMs = toInstant(value).epochMilliseconds - Temporal.Now.instant().epochMilliseconds;

  for (const { unit, ms } of RELATIVE_TIME_UNITS) {
    if (Math.abs(diffMs) >= ms) {
      return relativeTimeFormatter.format(Math.round(diffMs / ms), unit);
    }
  }

  return relativeTimeFormatter.format(Math.round(diffMs / 1000), "second");
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Formats a date the way RSS and HTTP expect (RFC 822, e.g. "Sat, 27 Sep 2026 00:00:00 GMT")
 *
 * @param value The date to format
 * @returns The date in UTC, as RFC 822
 */
export function formatRfc822(value: DateValue) {
  const d = toInstant(value).toZonedDateTimeISO("UTC");
  const pad = (n: number) => String(n).padStart(2, "0");

  return `${DAYS[d.dayOfWeek - 1]}, ${pad(d.day)} ${MONTHS[d.month - 1]} ${d.year} ${pad(d.hour)}:${pad(d.minute)}:${pad(d.second)} GMT`;
}
