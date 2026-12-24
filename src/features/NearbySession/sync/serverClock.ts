import { sessionSocketService } from "../services/sessionSocket.service";

const SAMPLES = 5;
const MAX_AGE_MS = 60_000;

/** Server clock minus phone clock, or null until it is known. */
let offsetMs: number | null = null;
let measuredAt = 0;
let isMeasuring = false;

/**
 * Phone clocks are often seconds off, so positions travel in server time.
 * Undefined until the clock is measured: the server then uses its own time.
 */
export const toServerTime = (phoneTime: number) =>
  offsetMs === null ? undefined : Math.round(phoneTime + offsetMs);

/** Without a measured clock, news counts as true the moment it arrives. */
export const toPhoneTime = (serverTime?: number | null) =>
  offsetMs === null || !serverTime ? Date.now() : serverTime - offsetMs;

export const isClockOld = () => Date.now() - measuredAt > MAX_AGE_MS;

/** Asks the server for its time a few times and keeps the quickest, most exact answer. */
export async function measureServerClock() {
  if (isMeasuring) return;
  isMeasuring = true;
  let best = { roundTrip: Infinity, offsetMs };
  for (let i = 0; i < SAMPLES; i += 1) {
    const sentAt = Date.now();
    const { now } = await sessionSocketService.request("clock:sync", {}, 3_000);
    // → offline, or a server that doesn't know this question yet
    if (!now) break;
    const receivedAt = Date.now();
    const sample = { roundTrip: receivedAt - sentAt, offsetMs: now - (sentAt + receivedAt) / 2 };
    if (sample.roundTrip < best.roundTrip) best = sample;
    offsetMs ??= sample.offsetMs;
  }
  offsetMs = best.offsetMs;
  measuredAt = Date.now();
  isMeasuring = false;
}
