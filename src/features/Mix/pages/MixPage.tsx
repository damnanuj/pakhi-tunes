import { useCallback, useMemo } from "react";
import { FlatList, ListRenderItem } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { YStack } from "tamagui";
import themeColors from "src/utils/theme/colors";
import ConnectionErrorState from "src/components/ConnectionErrorState";
import ScreenHeader from "src/components/ScreenHeader";
import MyText from "src/components/MyText";
import { useNetwork } from "src/contexts/NetworkContext";
import { useConnectionErrorProps, useRefreshable, useScrollBottomInset } from "src/hooks";
import SongListItem from "src/features/ArtistSongs/components/SongListItem";
import ArtistSongsPageSkeleton from "src/features/ArtistSongs/skeletons/ArtistSongsPageSkeleton";
import { getSongListKey } from "src/features/ArtistSongs/utils/songListKeys";
import { QueueProvider } from "src/features/Player/context/QueueContext";
import PlayAllButton, { PLAY_ALL_LIST_CLEARANCE } from "src/features/Player/components/PlayAllButton";
import type { ArtistSong } from "src/types/artistSongs.types";
import { decodeHtmlEntities } from "src/utils/functions/decodeHtmlEntities";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import MixCollage from "../components/MixCollage";
import { useMix } from "../queries/mixQuery";
import { mixSource } from "../services/mix.service";

const COVER_SIZE = moderateScale(140);

/** One Daily Mix, opened from Home → /home/mix/mix-1 */
export default function MixPage() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const { isOffline } = useNetwork();
  const { mix, isLoading, isError, isFetching, refetch } = useMix(key);
  const scrollBottomPadding = useScrollBottomInset({ includeTabBar: true, extra: 0 });

  const { refreshControl } = useRefreshable({
    onRefresh: async () => {
      await refetch();
    },
  });
  const connectionErrorProps = useConnectionErrorProps({ isOffline, refetch, isFetching });

  const songs = mix?.songs ?? [];
  const title = mix?.title ?? "Daily Mix";
  const queueSource = useMemo(() => (mix ? mixSource(mix) : null), [mix]);

  const renderItem: ListRenderItem<ArtistSong> = useCallback(
    ({ item }) => <SongListItem song={item} />,
    []
  );
  const keyExtractor = useCallback((item: ArtistSong) => getSongListKey(item), []);

  if (isLoading) {
    return (
      <YStack flex={1} bg={themeColors.dark.background}>
        <ScreenHeader showBack title={title} />
        <ArtistSongsPageSkeleton />
      </YStack>
    );
  }

  if (!queueSource || songs.length === 0) {
    return (
      <YStack flex={1} bg={themeColors.dark.background}>
        <ScreenHeader showBack title={title} />
        <ConnectionErrorState
          {...connectionErrorProps}
          subtitle={isOffline || isError ? undefined : "This mix isn't available right now."}
        />
      </YStack>
    );
  }

  const listHeader = (
    <YStack items="center" px={scale(20)} pb={verticalScale(16)}>
      <MixCollage songs={songs} size={COVER_SIZE} quality="500x500" />
      <MyText
        fontSize={moderateScale(18)}
        weight="700"
        color={themeColors.dark.onSurface}
        textAlign="center"
        mt={verticalScale(12)}
      >
        {title}
      </MyText>
      {mix?.subtitle ? (
        <MyText
          fontSize={moderateScale(13)}
          weight="500"
          color={themeColors.dark.textMuted}
          textAlign="center"
          mt={verticalScale(4)}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {decodeHtmlEntities(mix.subtitle)}
        </MyText>
      ) : null}
      <MyText
        fontSize={moderateScale(12)}
        weight="600"
        color={themeColors.dark.accent}
        mt={verticalScale(6)}
      >
        Made for you · {songs.length} songs
      </MyText>
    </YStack>
  );

  return (
    <YStack flex={1} bg={themeColors.dark.background}>
      <ScreenHeader showBack title={title} />
      <QueueProvider songs={songs} source={queueSource}>
        <FlatList
          data={songs}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          refreshControl={refreshControl}
          initialNumToRender={10}
          contentContainerStyle={{
            paddingBottom: scrollBottomPadding + PLAY_ALL_LIST_CLEARANCE,
          }}
          showsVerticalScrollIndicator={false}
        />
        <PlayAllButton />
      </QueueProvider>
    </YStack>
  );
}
