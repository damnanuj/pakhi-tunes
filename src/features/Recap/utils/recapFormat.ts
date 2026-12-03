/** 4320 -> "4,320" (Indian grouping for big numbers: 123456 -> "1,23,456"). */
export function formatCount(n: number): string {
  const s = String(Math.max(0, Math.round(n)));
  if (s.length <= 3) return s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${rest},${last3}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** ISO date -> "14 Feb 2026" (local time). Empty string if invalid. */
export function formatRecapDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** Cheeky line for how many times the most-replayed song was played. */
export function getReplayLine(playCount: number): string {
  if (playCount < 10) return "A healthy crush 💛";
  if (playCount < 30) return "Okay, you really like this one 🎧";
  if (playCount < 75) return "This is a lot. We noticed 👀";
  return "Are you okay? 😅";
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Days of the year that have passed so far (the whole year once it is over). */
export function daysElapsedInYear(year: number, now: Date = new Date()): number {
  const start = new Date(year, 0, 1).getTime();
  const end = Math.min(now.getTime(), new Date(year + 1, 0, 1).getTime());
  return Math.max(1, Math.round((end - start) / MS_PER_DAY));
}

/** Discovery pace, e.g. "That's 6 new songs every week 🧭". */
export function getDiscoveryLine(
  uniqueSongs: number,
  year: number,
  now: Date = new Date()
): string {
  const days = daysElapsedInYear(year, now);
  const perWeek = (uniqueSongs / days) * 7;

  if (perWeek >= 1.5) {
    return `That's ${Math.round(perWeek)} new songs every week 🧭`;
  }
  if (uniqueSongs > 0) {
    const everyDays = Math.max(1, Math.round(days / uniqueSongs));
    return `A new song every ${everyDays} ${everyDays === 1 ? "day" : "days"}. Picky, we like it 😌`;
  }
  return "Your next favourite song is waiting 🎧";
}

export type MinutesBreakdown = {
  /** e.g. "72" */
  hours: string;
  /** Listening time as whole days back to back, e.g. "3" or "0.4". */
  days: string;
  /** Average per day of the year so far, e.g. "13". */
  perDay: string;
};

/** Small numbers read better with one decimal; tiny ones as "<1". */
function formatSmall(n: number): string {
  if (n > 0 && n < 1) return n < 0.1 ? "<1" : n.toFixed(1);
  if (n < 10) return String(Math.round(n * 10) / 10);
  return formatCount(n);
}

export function getMinutesBreakdown(
  totalMinutes: number,
  year: number,
  now: Date = new Date()
): MinutesBreakdown {
  const hours = totalMinutes / 60;
  return {
    hours: formatSmall(hours),
    days: formatSmall(hours / 24),
    perDay: formatSmall(totalMinutes / daysElapsedInYear(year, now)),
  };
}

/** Cheeky line that fits how much the user actually listened. */
export function getMinutesLine(totalMinutes: number): string {
  const hours = totalMinutes / 60;
  const days = hours / 24;

  if (totalMinutes < 60) return "A warm-up year. Next year is yours 🔥";
  if (hours < 10) return "Quality over quantity. Every minute counted 😌";
  if (days < 1) return "That's a full binge-watch, except better 🎧";
  return `Basically ${formatCount(days)} ${Math.round(days) === 1 ? "day" : "days"} of ignoring calls 📵`;
}
