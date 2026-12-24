import { useCallback, useMemo, useState } from "react";
import { FlatList, type ListRenderItem, useWindowDimensions, View } from "react-native";
import { useRouter } from "expo-router";
import { YStack } from "tamagui";
import MyText from "src/components/MyText";
import ScreenHeader from "src/components/ScreenHeader";
import ConnectionErrorState from "src/components/ConnectionErrorState";
import PillTabs, { type PillTabItem } from "src/components/PillTabs";
import { useNetwork } from "src/contexts/NetworkContext";
import { useConnectionErrorProps, useRefreshable, useScrollBottomInset } from "src/hooks";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { formatLanguageLabel } from "src/utils/functions/formatLanguageLabel";
import { useAllTrendingPlaylists, useTrendingPlaylistsByLanguage } from "../queries/homeRecsQuery";
import type { TrendingPlaylist } from "../types/homeRecs.types";
import { deckCoverSize, PlaylistDeckCard } from "../components/PlaylistDeckCard";
import { PlaylistDeckSkeleton, TrendingTabsSkeleton } from "../skeletons/TrendingPlaylistsSkeleton";

const TITLE = "Trending playlists";
const ALL_TAB = "all";
const SIDE_PADDING = scale(20);
const COLUMN_GAP = scale(14);
// → loading: a grid of empty decks in the shape of the real cards
type DeckSkeletonItem = { id: string; skeleton: true };
type GridItem = TrendingPlaylist | DeckSkeletonItem;
const SKELETON_ITEMS: DeckSkeletonItem[] = Array.from({ length: 8 }, (_, i) => ({
  id: `skeleton-${i}`,
  skeleton: true,
}));
const isSkeleton = (item: GridItem): item is DeckSkeletonItem => "skeleton" in item;

const columnWrapperStyle = {
  gap: COLUMN_GAP,
  paddingHorizontal: SIDE_PADDING,
  marginBottom: verticalScale(18),
} as const;

/**
 * Home → Trending playlists → See all: every trending playlist of the
 * listener's languages, in the same blend as the row. Tabs: All, the
 * listener's languages, then every other language (loaded when opened).
 */
export default function TrendingPlaylistsPage() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { isOffline } = useNetwork();
  const scrollBottomPadding = useScrollBottomInset({ includeTabBar: true });
  const { data, isPending, isError, isFetching, refetch } = useAllTrendingPlaylists();
  const [tab, setTab] = useState(ALL_TAB);

  const playlists = useMemo(() => data?.results ?? [], [data]);
  // → the listener's languages that made it into the blend, in their order
  const ownLanguages = useMemo(() => {
    const present = new Set(playlists.map((playlist) => playlist.language));
    return (data?.languages ?? []).filter((language) => present.has(language));
  }, [data?.languages, playlists]);
  // → every other language the source has, after the listener's own
  const otherLanguages = useMemo(
    () => (data?.supportedLanguages ?? []).filter((language) => !ownLanguages.includes(language)),
    [data?.supportedLanguages, ownLanguages]
  );
  const activeTab =
    tab === ALL_TAB || ownLanguages.includes(tab) || otherLanguages.includes(tab) ? tab : ALL_TAB;
  const isOtherLanguage = otherLanguages.includes(activeTab);
  const other = useTrendingPlaylistsByLanguage(isOtherLanguage ? activeTab : null);

  const tabs: PillTabItem[] = useMemo(
    () => [
      { id: ALL_TAB, label: "All" },
      ...[...ownLanguages, ...otherLanguages].map((language) => ({
        id: language,
        label: formatLanguageLabel(language),
      })),
    ],
    [ownLanguages, otherLanguages]
  );
  const visible = useMemo(() => {
    if (isOtherLanguage) return other.data?.results ?? [];
    return activeTab === ALL_TAB ? playlists : playlists.filter((p) => p.language === activeTab);
  }, [activeTab, isOtherLanguage, other.data, playlists]);
  const loadingOther = isOtherLanguage && other.isPending;

  // → two decks per row, filling the width between the side paddings
  const coverSize = deckCoverSize((width - SIDE_PADDING * 2 - COLUMN_GAP) / 2);

  const { refreshControl } = useRefreshable({
    onRefresh: async () => {
      await (isOtherLanguage ? other.refetch() : refetch());
    },
  });
  const connectionErrorProps = useConnectionErrorProps({ isOffline, refetch, isFetching });

  const onOpen = useCallback(
    (playlist: TrendingPlaylist) => {
      router.push({
        pathname: "/home/playlist/[id]",
        params: { id: playlist.id, name: playlist.name },
      });
    },
    [router]
  );

  const renderItem: ListRenderItem<GridItem> = useCallback(
    ({ item }) =>
      isSkeleton(item) ? (
        <PlaylistDeckSkeleton coverSize={coverSize} />
      ) : (
        <PlaylistDeckCard playlist={item} coverSize={coverSize} onOpen={onOpen} />
      ),
    [coverSize, onOpen]
  );

  // → first load: skeleton tabs + decks · a language tab loading: real tabs + skeleton decks
  const firstLoad = isPending && !data;
  const listData: GridItem[] = firstLoad || loadingOther ? SKELETON_ITEMS : visible;

  const listHeader = useMemo(() => {
    if (firstLoad) {
      return (
        <YStack mb={verticalScale(16)}>
          <TrendingTabsSkeleton />
        </YStack>
      );
    }
    return tabs.length > 2 ? (
      <YStack mb={verticalScale(16)}>
        <PillTabs tabs={tabs} activeId={activeTab} onTabChange={setTab} />
      </YStack>
    ) : null;
  }, [activeTab, firstLoad, tabs]);

  if (isError && !data) {
    return (
      <YStack flex={1} bg={themeColors.dark.background}>
        <ScreenHeader showBack title={TITLE} />
        <ConnectionErrorState {...connectionErrorProps} />
      </YStack>
    );
  }

  return (
    <YStack flex={1} bg={themeColors.dark.background}>
      <ScreenHeader showBack title={TITLE} />
      <FlatList
        data={listData}
        scrollEnabled={!firstLoad}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={columnWrapperStyle}
        contentContainerStyle={{ paddingTop: verticalScale(8), paddingBottom: scrollBottomPadding }}
        refreshControl={refreshControl}
        showsVerticalScrollIndicator={false}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
        ListEmptyComponent={
          <View style={{ alignItems: "center", paddingVertical: verticalScale(24) }}>
            <MyText fontSize={moderateScale(14)} color={themeColors.dark.textMuted}>
              {isOtherLanguage && other.isError ? "Couldn't load playlists. Pull to retry." : "No playlists yet"}
            </MyText>
          </View>
        }
      />
    </YStack>
  );
}
