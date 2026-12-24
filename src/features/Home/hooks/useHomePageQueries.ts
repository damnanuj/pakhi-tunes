import { useCallback, useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { MIX_QUERY_KEY } from "src/features/Mix/queries/mixQuery";
import { HOME_RECS_QUERY_KEY } from "src/features/Recommendations/queries/homeRecsQuery";
import { useMyTaste } from "src/features/Taste/queries/tasteQuery";
import { useHomeLanguages, useIsTasteLoaded } from "src/features/Taste/store/tasteStore";
import { getNewReleaseSongs } from "src/types/newReleases.types";
import type { GenresResponse } from "src/types/genres.types";
import type { NewReleasesResponse } from "src/types/newReleases.types";
import type { TopArtistsResponse } from "src/types/topArtists.types";
import {
  getGenresHomeQueryOptions,
  getTopArtistsHomeQueryOptions,
} from "../queries/homeCatalogQuery";
import {
  getNewReleasesHomeAlbumsQueryOptions,
  getNewReleasesHomeSongsQueryOptions,
} from "../queries/newReleasesQuery";

function hasGenresContent(data: GenresResponse | undefined): boolean {
  return (data?.data?.length ?? 0) > 0;
}

function hasTopArtistsContent(data: TopArtistsResponse | undefined): boolean {
  return (data?.data?.results?.length ?? 0) > 0;
}

function hasNewReleasesAlbumsContent(
  data: NewReleasesResponse | undefined
): boolean {
  return (data?.data?.results?.length ?? 0) > 0;
}

function hasNewReleasesSongsContent(
  data: NewReleasesResponse | undefined
): boolean {
  return getNewReleaseSongs(data?.data?.results ?? []).length > 0;
}

/** Home query keys for a language set (null → default Home). */
export function homeQueryKeys(languages: string[] | null) {
  return [
    getGenresHomeQueryOptions().queryKey,
    getTopArtistsHomeQueryOptions(languages).queryKey,
    getNewReleasesHomeAlbumsQueryOptions(languages).queryKey,
    getNewReleasesHomeSongsQueryOptions(languages).queryKey,
    // → personal rows refresh with the rest of Home
    MIX_QUERY_KEY,
    HOME_RECS_QUERY_KEY,
  ];
}

export function useHomePageQueries() {
  const languages = useHomeLanguages();
  // → the languages are read from the phone first, else Home would load the default ones for nothing
  const enabled = useIsTasteLoaded();
  // → keeps Home languages in step with the server (DNA saved elsewhere, listening learned)
  useMyTaste();

  const [genresQuery, topArtistsQuery, albumsQuery, songsQuery] = useQueries({
    queries: [
      { ...getGenresHomeQueryOptions(), enabled },
      { ...getTopArtistsHomeQueryOptions(languages), enabled },
      { ...getNewReleasesHomeAlbumsQueryOptions(languages), enabled },
      { ...getNewReleasesHomeSongsQueryOptions(languages), enabled },
    ],
  });

  const refetchAll = useCallback(() => {
    return Promise.all(
      [genresQuery, topArtistsQuery, albumsQuery, songsQuery].map((query) =>
        query.refetch()
      )
    );
  }, [genresQuery, topArtistsQuery, albumsQuery, songsQuery]);

  return useMemo(() => {
    const results = [genresQuery, topArtistsQuery, albumsQuery, songsQuery];

    const hasDisplayableContent =
      hasGenresContent(genresQuery.data) ||
      hasTopArtistsContent(topArtistsQuery.data) ||
      hasNewReleasesAlbumsContent(albumsQuery.data) ||
      hasNewReleasesSongsContent(songsQuery.data);

    const isAnyFetching = results.some((query) => query.isFetching);
    const isAnyPending = results.some((query) => query.isPending);

    const queryHasContent = [
      hasGenresContent(genresQuery.data),
      hasTopArtistsContent(topArtistsQuery.data),
      hasNewReleasesAlbumsContent(albumsQuery.data),
      hasNewReleasesSongsContent(songsQuery.data),
    ];

    const allFailedWithoutData = results.every((query, index) => {
      if (queryHasContent[index]) return false;
      return query.isError || query.fetchStatus === "paused";
    });

    return {
      hasDisplayableContent,
      isAnyFetching,
      isAnyPending,
      allFailedWithoutData,
      refetchAll,
    };
  }, [genresQuery, topArtistsQuery, albumsQuery, songsQuery, refetchAll]);
}
