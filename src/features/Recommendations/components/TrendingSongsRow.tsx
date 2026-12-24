import { useCallback, useMemo } from "react";
import { Pressable, ScrollView } from "react-native";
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
import PodiumBlock from "./PodiumBlock";

const BLOCK_SONGS = 5;
/** → top 10; the queue goes on with the rest of the fetched songs */
const MAX_BLOCKS = 2;
const { blockWidth: BLOCK_WIDTH, blockGap: BLOCK_GAP, titleGap: TITLE_GAP } = PODIUM_LAYOUT;
const HOME_TRENDING_SOURCE: QueueSource = { type: "trending", list: "home" };

/** → songs 1–5, 6–10 · only full blocks, so the grid never shows a gap */
function podiumBlocks(songs: ArtistSong[]) {
  const count = Math.min(MAX_BLOCKS, Math.floor(songs.length / BLOCK_SONGS));
  return Array.from({ length: count }, (_, i) => songs.slice(i * BLOCK_SONGS, (i + 1) * BLOCK_SONGS));
}

/**
 * Home → "Trending songs": the top 10 of the charts in the listener's languages
 * (their first language leads) as podiums of five: one large cover, four small ones.
 * Tap plays from there; See All opens the full charts. Hidden below 5 songs.
 */
export default function TrendingSongsRow({ bottomGap = 0 }: { bottomGap?: number }) {
  const router = useRouter();
  const query = useTrendingSongs();
  // → a full listen marks it stale (learned languages moved): refresh when Home is back in focus
  useRefetchStaleOnFocus(query);
  const { playSongFromQueue, togglePlayPause } = usePlayback();
  const songs = useMemo(() => query.data?.results ?? [], [query.data]);
  const blocks = useMemo(() => podiumBlocks(songs), [songs]);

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
  if (!blocks.length) return null;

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
      {/* → one swipe = the next five */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={BLOCK_WIDTH + BLOCK_GAP}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: ROW_SIDE, gap: BLOCK_GAP }}
      >
        {blocks.map((block, index) => (
          <PodiumBlock key={index} songs={block} firstRank={index * BLOCK_SONGS + 1} onPlay={onPlay} />
        ))}
      </ScrollView>
    </YStack>
  );
}
