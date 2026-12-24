import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMyTaste,
  getTasteAlbums,
  getTasteArtists,
  getTasteLanguages,
  getTastePlaylists,
  saveMyTaste,
} from "../services/taste.service";
import { useTasteListener, useTasteStore } from "../store/tasteStore";
import type { SaveTastePayload, TasteSummary } from "../types/taste.types";

const OPTIONS_STALE_MS = 30 * 60 * 1000;

export const TASTE_QUERY_KEY = ["taste"] as const;
const tasteMeKey = (listener: string) => [...TASTE_QUERY_KEY, "me", listener] as const;

export function useTasteLanguages() {
  return useQuery({
    queryKey: [...TASTE_QUERY_KEY, "languages"],
    queryFn: getTasteLanguages,
    staleTime: Infinity,
  });
}

export function useTasteArtists(languages: string[]) {
  return useQuery({
    queryKey: [...TASTE_QUERY_KEY, "artists", languages.join(",")],
    queryFn: () => getTasteArtists(languages),
    enabled: languages.length > 0,
    staleTime: OPTIONS_STALE_MS,
  });
}

export function useTasteAlbums(artistIds: string[], languages: string[]) {
  return useQuery({
    queryKey: [...TASTE_QUERY_KEY, "albums", artistIds.join(","), languages.join(",")],
    queryFn: () => getTasteAlbums(artistIds, languages),
    enabled: artistIds.length > 0,
    staleTime: OPTIONS_STALE_MS,
  });
}

export function useTastePlaylists(artistIds: string[], languages: string[]) {
  return useQuery({
    queryKey: [...TASTE_QUERY_KEY, "playlists", artistIds.join(","), languages.join(",")],
    queryFn: () => getTastePlaylists(artistIds, languages),
    staleTime: OPTIONS_STALE_MS,
  });
}

// → null = default Home (also for an older server that doesn't send homeLanguages)
const homeLanguagesOf = (summary: TasteSummary) =>
  summary.isDefaultLanguages || !summary.homeLanguages?.length ? null : summary.homeLanguages;

/** The listener's saved taste. Keeps the local "completed" flag and Home languages in step with the server. */
export function useMyTaste({ enabled = true } = {}) {
  const listener = useTasteListener();
  const setCompleted = useTasteStore((s) => s.setCompleted);
  const setHomeLanguages = useTasteStore((s) => s.setHomeLanguages);
  const query = useQuery({
    queryKey: tasteMeKey(listener),
    queryFn: getMyTaste,
    enabled,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (!query.data) return;
    setCompleted(listener, query.data.isCompleted);
    setHomeLanguages(listener, homeLanguagesOf(query.data));
  }, [query.data, listener, setCompleted, setHomeLanguages]);

  return query;
}

export function useSaveTaste() {
  const queryClient = useQueryClient();
  const listener = useTasteListener();
  const setCompleted = useTasteStore((s) => s.setCompleted);
  const setHomeLanguages = useTasteStore((s) => s.setHomeLanguages);

  return useMutation({
    mutationFn: (payload: SaveTastePayload) => saveMyTaste(payload),
    onSuccess: (summary) => {
      queryClient.setQueryData(tasteMeKey(listener), summary);
      setCompleted(listener, summary.isCompleted);
      // → Home query keys carry the languages, so Home refetches by itself
      setHomeLanguages(listener, homeLanguagesOf(summary));
      // → new taste, so Up Next and mixes must be fetched again
      void queryClient.invalidateQueries({ queryKey: ["recommendations"] });
      void queryClient.invalidateQueries({ queryKey: ["mixes"] });
      void queryClient.invalidateQueries({ queryKey: ["homeRecs"] });
    },
  });
}
