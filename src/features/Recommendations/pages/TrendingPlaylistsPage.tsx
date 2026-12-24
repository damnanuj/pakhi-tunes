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
import NewReleasesAllPageSkeleton from "src/features/Home/skeletons/NewReleasesAllPageSkeleton";
import { useAllTrendingPlaylists } from "../queries/homeRecsQuery";
import type { TrendingPlaylist } from "../types/homeRecs.types";
import { deckCoverSize, PlaylistDeckCard } from "../components/PlaylistDeckCard";

const TITLE = "Trending playlists";
const ALL_TAB = "all";
const SIDE_PADDING = scale(20);
const COLUMN_GAP = scale(14);

const columnWrapperStyle = {
  gap: COLUMN_GAP,
  paddingHorizontal: SIDE_PADDING,
  marginBottom: verticalScale(18),
} as const;

/**
 * Home → Trending playlists → See all: every trending playlist of the
 * listener's languages, in the same blend as the row, with a tab per language.
 */
export default function TrendingPlaylistsPage() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { isOffline } = useNetwork();
  const scrollBottomPadding = useScrollBottomInset({ includeTabBar: true });
  const { data, isPending, isError, isFetching, refetch } = useAllTrendingPlaylists();
  const [tab, setTab] = useState(ALL_TAB);

  const playlists = useMemo(() => data?.results ?? [], [data]);
  // → a tab only for languages that have playlists, in the listener's order
  const languages = useMemo(() => {
    const present = new Set(playlists.map((playlist) => playlist.language));
    return (data?.languages ?? []).filter((language) => present.has(language));
  }, [data?.languages, playlists]);
  const activeTab = tab === ALL_TAB || languages.includes(tab) ? tab : ALL_TAB;

  const tabs: PillTabItem[] = useMemo(
    () => [
      { id: ALL_TAB, label: "All" },
      ...languages.map((language) => ({ id: language, label: formatLanguageLabel(language) })),
    ],
    [languages]
  );
  const visible = useMemo(
    () => (activeTab === ALL_TAB ? playlists : playlists.filter((p) => p.language === activeTab)),
    [activeTab, playlists]
  );

  // → two decks per row, filling the width between the side paddings
  const coverSize = deckCoverSize((width - SIDE_PADDING * 2 - COLUMN_GAP) / 2);

  const { refreshControl } = useRefreshable({
    onRefresh: async () => {
      await refetch();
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

  const renderItem: ListRenderItem<TrendingPlaylist> = useCallback(
    ({ item }) => <PlaylistDeckCard playlist={item} coverSize={coverSize} onOpen={onOpen} />,
    [coverSize, onOpen]
  );

  const listHeader = useMemo(
    () =>
      languages.length > 1 ? (
        <YStack mb={verticalScale(16)}>
          <PillTabs tabs={tabs} activeId={activeTab} onTabChange={setTab} />
        </YStack>
      ) : null,
    [activeTab, languages.length, tabs]
  );

  if (isError && !data) {
    return (
      <YStack flex={1} bg={themeColors.dark.background}>
        <ScreenHeader showBack title={TITLE} />
        <ConnectionErrorState {...connectionErrorProps} />
      </YStack>
    );
  }

  if (isPending && !data) {
    return (
      <YStack flex={1} bg={themeColors.dark.background}>
        <ScreenHeader showBack title={TITLE} />
        <NewReleasesAllPageSkeleton />
      </YStack>
    );
  }

  return (
    <YStack flex={1} bg={themeColors.dark.background}>
      <ScreenHeader showBack title={TITLE} />
      <FlatList
        data={visible}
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
              No playlists yet
            </MyText>
          </View>
        }
      />
    </YStack>
  );
}
