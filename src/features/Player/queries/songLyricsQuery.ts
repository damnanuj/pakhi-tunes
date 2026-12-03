import { useQuery } from "@tanstack/react-query";
import { getSongLyrics } from "src/services/songLyrics.service";

const LYRICS_GC_TIME_MS = 30 * 60 * 1000;

export function songLyricsQueryKey(id: string) {
  return ["songLyrics", id] as const;
}

/**
 * Lyrics never change, so a fetched song is never refetched while cached.
 * Only runs while the lyrics view is open.
 */
export function useSongLyrics(id: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: songLyricsQueryKey(id ?? ""),
    queryFn: () => getSongLyrics(id as string),
    enabled: enabled && Boolean(id),
    staleTime: Infinity,
    gcTime: LYRICS_GC_TIME_MS,
  });
}
