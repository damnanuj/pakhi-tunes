import { useCallback, useMemo, useState } from "react";
import { FlatList, type ListRenderItem, View } from "react-native";
import { YStack } from "tamagui";
import ConnectionErrorState from "src/components/ConnectionErrorState";
import MyText from "src/components/MyText";
import PillTabs, { type PillTabItem } from "src/components/PillTabs";
import ScreenHeader from "src/components/ScreenHeader";
import { useNetwork } from "src/contexts/NetworkContext";
import { useConnectionErrorProps, useRefreshable, useScrollBottomInset } from "src/hooks";
import themeColors from "src/utils/theme/colors";
import { moderateScale, verticalScale } from "src/utils/functions/dimensions";
import { formatLanguageLabel } from "src/utils/functions/formatLanguageLabel";
import SongListItem from "src/features/ArtistSongs/components/SongListItem";
import SongListItemSkeleton from "src/features/ArtistSongs/skeletons/SongListItemSkeleton";
import { QueueProvider } from "src/features/Player/context/QueueContext";
import type { QueueSource } from "src/features/Player/types";
import type { ArtistSong } from "src/types/artistSongs.types";
import { useAllTrendingSongs, useTrendingSongsByLanguage } from "../queries/homeRecsQuery";
import { TrendingTabsSkeleton } from "../skeletons/TrendingPlaylistsSkeleton";

const TITLE = "Trending songs";
const ALL_TAB = "all";
const SKELETON_COUNT = 10;

/**
 * Home → Trending songs → See all: the top 50 with their ranks. Tabs: All (the
 * same blend as the row), the listener's languages, then every other language;
 * a language tab is that language's own chart, loaded when opened.
 */
export default function TrendingSongsPage() {
  const { isOffline } = useNetwork();
  const scrollBottomPadding = useScrollBottomInset({ includeTabBar: true });
  const [tab, setTab] = useState(ALL_TAB);
  const all = useAllTrendingSongs();
  const chart = useTrendingSongsByLanguage(tab === ALL_TAB ? null : tab);
  const { data, isPending, isError, isFetching, fetchStatus, refetch } = tab === ALL_TAB ? all : chart;
  // → paused = no internet: a message instead of a skeleton that never ends
  const isPaused = fetchStatus === "paused";

  const tabs: PillTabItem[] = useMemo(() => {
    // → own languages first, the rest in the source's order
    const languages = new Set([...(all.data?.languages ?? []), ...(all.data?.supportedLanguages ?? [])]);
    return [
      { id: ALL_TAB, label: "All" },
      ...[...languages].map((language) => ({ id: language, label: formatLanguageLabel(language) })),
    ];
  }, [all.data]);

  const songs = useMemo(() => data?.results ?? [], [data]);
  const source = useMemo<QueueSource>(() => ({ type: "trending", list: tab }), [tab]);

  const { refreshControl } = useRefreshable({
    onRefresh: async () => {
      await refetch();
    },
  });
  const connectionErrorProps = useConnectionErrorProps({ isOffline, refetch, isFetching });

  const renderItem: ListRenderItem<ArtistSong> = useCallback(
    ({ item, index }) => <SongListItem song={item} rank={index + 1} />,
    []
  );

  const listHeader = (
    <YStack mb={verticalScale(8)}>
      {all.data ? <PillTabs tabs={tabs} activeId={tab} onTabChange={setTab} /> : <TrendingTabsSkeleton />}
    </YStack>
  );

  if (!all.data && (all.isError || all.fetchStatus === "paused")) {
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
      <QueueProvider songs={songs} source={source}>
        <FlatList
          data={songs}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          refreshControl={refreshControl}
          contentContainerStyle={{ paddingBottom: scrollBottomPadding }}
          showsVerticalScrollIndicator={false}
          initialNumToRender={12}
          maxToRenderPerBatch={8}
          windowSize={5}
          removeClippedSubviews
          ListEmptyComponent={
            isPending && !isPaused ? (
              <View>
                {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                  <SongListItemSkeleton key={i} />
                ))}
              </View>
            ) : (
              <View style={{ alignItems: "center", paddingVertical: verticalScale(24) }}>
                <MyText fontSize={moderateScale(14)} color={themeColors.dark.textMuted}>
                  {isError || isPaused ? "Couldn't load songs. Pull to retry." : "No trending songs yet"}
                </MyText>
              </View>
            )
          }
        />
      </QueueProvider>
    </YStack>
  );
}
