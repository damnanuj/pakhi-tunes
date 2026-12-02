import apiClient from "src/utils/api/client";
import { endpoints } from "src/utils/endpoints";
import { isAnalyticsTrackingEnabled } from "src/utils/constants/analyticsTracking";

export type ListeningReportPayload = {
  songId: string;
  encryptedId?: string;
  title: string;
  artist: string;
  artworkUrl?: string;
  albumName?: string;
  durationSec?: number;
  /** Time actually played since the previous report of this play. */
  listenedMs: number;
  /** True only on the first report of a song start; the server counts one play. */
  newPlay: boolean;
  /** Identifies one song start across its reports (debugging / dedupe). */
  playId: string;
  deviceId: string;
};

export type ListeningReportResult = {
  recorded: boolean;
  skipped?: boolean;
  guestRemainingMs: number | null;
  guestTotalListenedMs?: number | null;
};

type ListeningReportApiResponse = {
  data: ListeningReportResult;
  error: Record<string, unknown>;
  isSuccess: boolean;
};

export function isListeningTrackingEnabled(): boolean {
  return isAnalyticsTrackingEnabled();
}

export async function reportListening(
  payload: ListeningReportPayload
): Promise<ListeningReportResult> {
  if (!isListeningTrackingEnabled()) {
    return {
      recorded: false,
      skipped: true,
      guestRemainingMs: null,
    };
  }

  const { data } = await apiClient.post<ListeningReportApiResponse>(
    endpoints.listening.report,
    {
      ...payload,
      trackStats: true,
    }
  );

  return data.data;
}
