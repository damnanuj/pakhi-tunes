// The recap's cheeky lines, chosen from the user's numbers.
import { daysElapsedInYear, formatCount } from "./recapFormat";

/** For how many times the most-replayed song was played. */
export function getReplayLine(playCount: number): string {
  if (playCount < 10) return "A healthy crush 💛";
  if (playCount < 30) return "Okay, you really like this one 🎧";
  if (playCount < 75) return "This is a lot. We noticed 👀";
  return "Are you okay? 😅";
}

/** Discovery pace, e.g. "That's 6 new songs every week 🧭". */
export function getDiscoveryLine(uniqueSongs: number, year: number, now: Date = new Date()): string {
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

/** Fits how much the user actually listened. */
export function getMinutesLine(totalMinutes: number): string {
  const hours = totalMinutes / 60;
  const days = hours / 24;

  if (totalMinutes < 60) return "A warm-up year. Next year is yours 🔥";
  if (hours < 10) return "Quality over quantity. Every minute counted 😌";
  if (days < 1) return "That's a full binge-watch, except better 🎧";
  return `Basically ${formatCount(days)} ${Math.round(days) === 1 ? "day" : "days"} of ignoring calls 📵`;
}
