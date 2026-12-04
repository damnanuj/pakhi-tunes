import apiClient from "src/utils/api/client";
import { endpoints } from "src/utils/endpoints";

export type RecapEventType =
  | "popup_shown"
  | "play_clicked"
  | "later_clicked"
  | "header_opened"
  | "recap_loaded"
  | "replay_clicked"
  | "progress";

/**
 * Fire-and-forget engagement tracking. Never awaited, never throws, never
 * touches state: a failed or offline event is simply dropped, so tracking can
 * never slow down or break the recap.
 */
export function trackRecapEvent(
  year: number | null | undefined,
  type: RecapEventType,
  extra?: { slide: number; total: number }
): void {
  if (!year) return;
  apiClient.post(endpoints.recapEvents(year), { type, ...extra }).catch(() => {});
}
