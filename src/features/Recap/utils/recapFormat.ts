/** 4320 -> "4,320" (Indian grouping for big numbers: 123456 -> "1,23,456"). */
export function formatCount(n: number): string {
  const s = String(Math.max(0, Math.round(n)));
  if (s.length <= 3) return s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${rest},${last3}`;
}

export type MinutesComparison = {
  /** Short stat chip, e.g. "72 hours". */
  chip: string;
  /** Cheeky one-liner under the number. */
  line: string;
};

/** Picks a comparison that fits how much the user actually listened. */
export function getMinutesComparison(totalMinutes: number): MinutesComparison {
  const hours = totalMinutes / 60;
  const days = hours / 24;

  if (totalMinutes < 60) {
    return {
      chip: `${Math.round(totalMinutes)} min`,
      line: "A warm-up year. 2027 is yours 🔥",
    };
  }
  if (hours < 10) {
    return {
      chip: `${Math.round(hours)} hours`,
      line: "Quality over quantity. Every minute counted 😌",
    };
  }
  if (days < 1) {
    return {
      chip: `${Math.round(hours)} hours`,
      line: "That's a full binge-watch, except better 🎧",
    };
  }
  const roundedDays = Math.round(days * 10) / 10;
  const dayLabel = roundedDays === 1 ? "day" : "days";
  return {
    chip: `${roundedDays} ${dayLabel} non-stop`,
    line: `${formatCount(hours)} hours of vibes. Basically ${formatCount(days)} ${Math.round(days) === 1 ? "day" : "days"} of ignoring calls 📵`,
  };
}
