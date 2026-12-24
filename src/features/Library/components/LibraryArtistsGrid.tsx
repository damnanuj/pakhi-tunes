import { useCallback, useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  type ListRenderItem,
  StyleSheet,
  View,
} from "react-native";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import ConnectionErrorState from "src/components/ConnectionErrorState";
import { useNetwork } from "src/contexts/NetworkContext";
import { useConnectionErrorProps, useRefreshable, useScrollBottomInset } from "src/hooks";
import { useDebouncedValue } from "src/hooks/useDebouncedValue";
import { getSearchCategory, getTopArtists } from "src/services";
import MyText from "src/components/MyText";
import { languagesKey } from "src/features/Home/queries/newReleasesQuery";
import { useHomeLanguages } from "src/features/Taste/store/tasteStore";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import { moderateScale, verticalScale } from "src/utils/functions/dimensions";
import themeColors from "src/utils/theme/colors";
import LibraryCard from "./LibraryCard";
import LibraryGridSkeleton from "../skeletons/LibraryGridSkeleton";
import {
  LIBRARY_GRID_COLUMN_WRAPPER_STYLE,
  LIBRARY_ROW_WRAPPER_STYLE,
} from "../libraryGridLayout";
import type { LibraryItem } from "../types/libraryItem";
import type { TopArtist } from "src/types/topArtists.types";
import type { SearchArtistItem, SearchCategoryResponse } from "src/types/songSearch.types";

export const TOP_ARTISTS_LIMIT = 50;
// → catalog search kicks in from 2 letters; one page is plenty for a grid
const MIN_SEARCH_LENGTH = 2;
const SEARCH_LIMIT = 30;
const SEARCH_STALE_MS = 5 * 60 * 1000;

export { LIBRARY_GRID_COLUMN_WRAPPER_STYLE } from "../libraryGridLayout";

const rowWrapperStyle = LIBRARY_ROW_WRAPPER_STYLE;

function mapArtistToLibraryItem(artist: TopArtist): LibraryItem {
  return {
    id: artist.encrypted_id || artist.id,
    imageUrl: artist.image,
    title: artist.name,
  };
}

function mapSearchArtistToLibraryItem(artist: SearchArtistItem): LibraryItem {
  return {
    id: artist.encrypted_id || artist.id,
    imageUrl: getSongCoverUrl(artist.image ?? [], "500x500"),
    title: artist.name,
  };
}

const normalize = (text: string) => text.toLowerCase().trim();

/** → artists already on the page first (instant), then catalog matches, no repeats */
function mergeArtists(local: LibraryItem[], remote: LibraryItem[]): LibraryItem[] {
  const seen = new Set<string>();
  const out: LibraryItem[] = [];
  for (const item of [...local, ...remote]) {
    const name = normalize(item.title);
    if (!item.id || seen.has(item.id) || seen.has(name)) continue;
    seen.add(item.id);
    seen.add(name);
    out.push(item);
  }
  return out;
}

/**
 * Top Artists grid: the listener's languages (Music DNA, else learned, else the
 * default list), like the Home row. With `search`, artists on the page match at
 * once and the whole catalog is searched after a short pause.
 */
export default function LibraryArtistsGrid({ search = "" }: { search?: string }) {
  const router = useRouter();
  const { isOffline } = useNetwork();
  const scrollBottomPadding = useScrollBottomInset({ includeTabBar: true });
  const listContentStyle = useMemo(
    () => ({
      paddingBottom: scrollBottomPadding,
    }),
    [scrollBottomPadding]
  );
  const languages = useHomeLanguages();
  const topArtistsKey = useMemo(
    () => ["topArtists", TOP_ARTISTS_LIMIT, languagesKey(languages)],
    [languages]
  );
  const { refreshControl } = useRefreshable({ queryKeys: topArtistsKey });

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: topArtistsKey,
    queryFn: () =>
      getTopArtists({ limit: TOP_ARTISTS_LIMIT, ...(languages?.length ? { languages } : {}) }),
  });

  const query = normalize(search);
  const debouncedQuery = normalize(useDebouncedValue(search));
  const isSearching = query.length > 0;
  const searchQuery = useQuery({
    queryKey: ["searchCategory", "artists", debouncedQuery, SEARCH_LIMIT],
    queryFn: () =>
      getSearchCategory<SearchArtistItem>({
        q: debouncedQuery,
        type: "artists",
        limit: SEARCH_LIMIT,
        offset: 0,
      }),
    enabled: debouncedQuery.length >= MIN_SEARCH_LENGTH,
    staleTime: SEARCH_STALE_MS,
    placeholderData: keepPreviousData,
  });
  const connectionErrorProps = useConnectionErrorProps({
    isOffline,
    refetch,
    isFetching,
  });

  const artists = data?.data?.results ?? [];
  const artistItems = useMemo(
    () => artists.map(mapArtistToLibraryItem),
    [artists]
  );

  const remoteResults = (searchQuery.data as SearchCategoryResponse<SearchArtistItem> | undefined)?.data
    ?.results;
  const visibleItems = useMemo(() => {
    if (!isSearching) return artistItems;
    const local = artistItems.filter((item) => normalize(item.title).includes(query));
    // → older results of a previous query stay out until this query's results land
    const remote =
      debouncedQuery.length >= MIN_SEARCH_LENGTH && query.startsWith(debouncedQuery)
        ? (remoteResults ?? []).map(mapSearchArtistToLibraryItem).filter((item) => item.imageUrl)
        : [];
    return mergeArtists(local, remote);
  }, [artistItems, debouncedQuery, isSearching, query, remoteResults]);
  const isSearchPending =
    isSearching &&
    query.length >= MIN_SEARCH_LENGTH &&
    (query !== debouncedQuery || searchQuery.isFetching);

  const handleArtistPress = useCallback(
    (item: LibraryItem) => {
      router.push({
        pathname: "/home/top-artists/[id]",
        params: { id: item.id, name: item.title },
      });
    },
    [router]
  );

  const renderArtistItem = useCallback<ListRenderItem<LibraryItem>>(
    ({ item }) => (
      <View style={rowWrapperStyle}>
        <LibraryCard
          id={item.id}
          imageUrl={item.imageUrl}
          title={item.title}
          onPress={() => handleArtistPress(item)}
        />
      </View>
    ),
    [handleArtistPress]
  );

  const keyExtractor = useCallback((item: LibraryItem) => item.id, []);

  if (isLoading) {
    return (
      <View style={styles.flex}>
        <LibraryGridSkeleton contentBottomPadding={scrollBottomPadding} />
      </View>
    );
  }

  if (isError && !isSearching) {
    return (
      <ConnectionErrorState {...connectionErrorProps} />
    );
  }

  if (isSearching && visibleItems.length === 0) {
    return (
      <View style={styles.empty}>
        {isSearchPending ? (
          <ActivityIndicator color={themeColors.dark.accent} />
        ) : (
          <MyText fontSize={moderateScale(14)} weight="500" color={themeColors.dark.textMuted}>
            No artists found
          </MyText>
        )}
      </View>
    );
  }

  return (
    <FlatList
      style={styles.flex}
      data={visibleItems}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      keyExtractor={keyExtractor}
      numColumns={2}
      columnWrapperStyle={LIBRARY_GRID_COLUMN_WRAPPER_STYLE}
      contentContainerStyle={listContentStyle}
      refreshControl={isSearching ? undefined : refreshControl}
      showsVerticalScrollIndicator={false}
      renderItem={renderArtistItem}
      initialNumToRender={10}
      maxToRenderPerBatch={8}
      windowSize={7}
      removeClippedSubviews
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  empty: { flex: 1, alignItems: "center", paddingTop: verticalScale(48) },
});
