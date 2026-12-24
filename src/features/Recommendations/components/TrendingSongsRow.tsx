import { useCallback, useMemo } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import { usePlayback } from "src/features/Player/context/PlayerContext";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import type { QueueSource } from "src/features/Player/types";
import type { ArtistSong } from "src/types/artistSongs.types";
import { useRefetchStaleOnFocus } from "../hooks/useRefetchStaleOnFocus";
import { useTrendingSongs } from "../queries/homeRecsQuery";
import { TrendingSongsRowSkeleton } from "../skeletons/TrendingSongsSkeleton";
import { PODIUM_LAYOUT, ROW_SIDE } from "../utils/rowLayout";
import { rankOffset } from "./RankNumber";
import TrendingSongCard from "./TrendingSongCard";

const MIN_SONGS = 3;
/** → the queue goes on with the rest of the fetched songs */
const VISIBLE_SONGS = 10;
const { rowGap: ROW_GAP, columnGap: COLUMN_GAP, titleGap: TITLE_GAP } = PODIUM_LAYOUT;
const HOME_TRENDING_SOURCE: QueueSource = { type: "trending", list: "home" };

/** → 10 songs → [1] [2, 3] [4, 5] [6, 7] [8, 9] [10]: a song alone in its column is large */
function rankColumns(count: number) {
  const columns = [[1]];
  for (let rank = 2; rank <= count; rank += 2) {
    columns.push(rank < count ? [rank, rank + 1] : [rank]);
  }
  return columns;
}

/**
 * Home → "Trending songs": the top 10 of the charts in the listener's languages
 * (their first language leads) as a podium: 1 and 10 large, 2–9 small in two rows between them,
 * each with its number tucked behind the cover.
 * Tap plays from there; See All opens the full charts. Hidden below 3 songs.
 */
export default function TrendingSongsRow({ bottomGap = 0 }: { bottomGap?: number }) {
  const router = useRouter();
  const query = useTrendingSongs();
  // → a full listen marks it stale (learned languages moved): refresh when Home is back in focus
  useRefetchStaleOnFocus(query);
  const { playSongFromQueue, togglePlayPause } = usePlayback();
  const songs = useMemo(() => query.data?.results ?? [], [query.data]);

  const onPlay = useCallback(
    (song: ArtistSong) => {
      if (usePlayerStore.getState().activeTrack?.id === song.id) {
        void togglePlayPause();
        return;
      }
      void playSongFromQueue(songs, Math.max(0, songs.indexOf(song)), HOME_TRENDING_SOURCE);
    },
    [playSongFromQueue, songs, togglePlayPause]
  );

  // → every listener has this row, so it always gets a skeleton
  if (query.isPending && query.fetchStatus !== "paused") {
    return <TrendingSongsRowSkeleton bottomGap={bottomGap} />;
  }
  if (songs.length < MIN_SONGS) return null;

  return (
    <YStack style={{ marginBottom: bottomGap }}>
      <XStack justify="space-between" items="center" mb={TITLE_GAP} px={ROW_SIDE}>
        <MyText fontSize={moderateScale(18)} fontWeight="600" color={themeColors.dark.onSurface}>
          Trending songs
        </MyText>
        <Pressable onPress={() => router.push("/home/trending-songs" as never)} hitSlop={8}>
          <MyText fontSize={moderateScale(14)} color={themeColors.dark.accent}>
            See All
          </MyText>
        </Pressable>
      </XStack>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: ROW_SIDE, gap: COLUMN_GAP }}
      >
        {rankColumns(Math.min(songs.length, VISIBLE_SONGS)).map((ranks) => {
          const isLarge = ranks.length === 1;
          const numberSpace = Math.max(...ranks.map((rank) => rankOffset(rank, isLarge)));
          return (
            <View key={ranks[0]} style={{ gap: ROW_GAP }}>
              {ranks.map((rank) => (
                <TrendingSongCard
                  key={songs[rank - 1].id}
                  song={songs[rank - 1]}
                  rank={rank}
                  isLarge={isLarge}
                  numberSpace={numberSpace}
                  onPlay={onPlay}
                />
              ))}
            </View>
          );
        })}
      </ScrollView>
    </YStack>
  );
}
