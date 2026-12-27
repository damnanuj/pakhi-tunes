import { useEffect, useState } from "react";

function minutesAndSeconds(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Time left until a moment, such as "2:59". Null without one. */
export function useCountdown(until: number | null) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (until === null) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(timer);
  }, [until]);

  return until === null ? null : minutesAndSeconds(until - now);
}
