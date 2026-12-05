// Number and date formatting for the recap. No copy here: see recapCopy.ts.

/** 4320 -> "4,320" (Indian grouping for big numbers: 123456 -> "1,23,456"). */
export function formatCount(n: number): string {
  const s = String(Math.max(0, Math.round(n)));
  if (s.length <= 3) return s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${rest},${last3}`;
}

/** 348 -> "348 min". */
export function formatMinutes(minutes: number): string {
  return `${formatCount(minutes)} min`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** ISO date -> "14 Feb 2026" (local time). Empty string if invalid. */
export function formatRecapDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Days of the year that have passed so far (the whole year once it is over). */
export function daysElapsedInYear(year: number, now: Date = new Date()): number {
  const start = new Date(year, 0, 1).getTime();
  const end = Math.min(now.getTime(), new Date(year + 1, 0, 1).getTime());
  return Math.max(1, Math.round((end - start) / MS_PER_DAY));
}

/** Small numbers read better with one decimal; tiny ones as "<1". */
function formatSmall(n: number): string {
  if (n > 0 && n < 1) return n < 0.1 ? "<1" : n.toFixed(1);
  if (n < 10) return String(Math.round(n * 10) / 10);
  return formatCount(n);
}

/** Total listening as hours, days back to back, and minutes per day so far. */
export function getMinutesBreakdown(totalMinutes: number, year: number, now: Date = new Date()) {
  const hours = totalMinutes / 60;
  return {
    hours: formatSmall(hours),
    days: formatSmall(hours / 24),
    perDay: formatSmall(totalMinutes / daysElapsedInYear(year, now)),
  };
}

/** True when `name` is one of the song's comma-separated artists. */
export function isByArtist(songArtist: string, name: string): boolean {
  const target = name.toLowerCase();
  return songArtist.split(",").some((a) => a.trim().toLowerCase() === target);
}
