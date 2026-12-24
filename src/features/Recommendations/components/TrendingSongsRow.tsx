import { memo, useCallback, useMemo } from "react";
import { Image, Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, verticalScale } from "src/utils/functions/dimensions";
import { decodeHtmlEntities } from "src/utils/functions/decodeHtmlEntities";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import { usePlayback } from "src/features/Player/context/PlayerContext";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import type { QueueSource } from "src/features/Player/types";
import { PlayingArtworkIndicator } from "src/features/ArtistSongs/components/PlayingArtworkIndicator";
import type { ArtistSong } from "src/types/artistSongs.types";
import { useRefetchStaleOnFocus } from "../hooks/useRefetchStaleOnFocus";
import { useTrendingSongs } from "../queries/homeRecsQuery";
import { TrendingSongsRowSkeleton } from "../skeletons/TrendingSongsSkeleton";
import { RANK_LAYOUT, ROW_SIDE } from "../utils/rowLayout";
import RankNumber, { rankOffset } from "./RankNumber";

const MIN_SONGS = 3;
/** → the queue goes on with the rest of the fetched songs */
const VISIBLE_SONGS = 10;
const { cover: COVER, radius: RADIUS, gap: GAP, titleGap: TITLE_GAP } = RANK_LAYOUT;
const HOME_TRENDING_SOURCE: QueueSource = { type: "trending", list: "home" };

const TrendingSongCard = memo(function TrendingSongCard({
  song,
  rank,
  onPlay,
}: {
  song: ArtistSong;
  rank: number;
  onPlay: (song: ArtistSong) => void;
}) {
  const isActive = usePlayerStore((s) => s.activeTrack?.id === song.id);
  // → only the playing card redraws on play / pause
  const isPlaying = usePlayerStore((s) => s.isPlaying && s.activeTrack?.id === song.id);
  const { accent, onSurface, surface, textMuted } = themeColors.dark;
  const name = decodeHtmlEntities(song.name);
  const artists = decodeHtmlEntities(song.artists?.primary?.map((artist) => artist.name).join(", ") ?? "");
  const cover = getSongCoverUrl(song.image, "500x500");
  const offset = rankOffset(rank);

  return (
    <Pressable
      onPress={() => onPlay(song)}
      accessibilityRole="button"
      accessibilityLabel={`Number ${rank}, ${name} by ${artists}`}
      style={({ pressed }) => ({ width: offset + COVER, opacity: pressed ? 0.88 : 1 })}
    >
      <View style={{ height: COVER }}>
        <View style={{ position: "absolute", left: 0, top: 0 }}>
          <RankNumber rank={rank} color={rank <= 3 ? accent : textMuted} />
        </View>
        <View
          style={{
            marginLeft: offset,
            width: COVER,
            height: COVER,
            borderRadius: RADIUS,
            overflow: "hidden",
            backgroundColor: surface,
          }}
        >
          {cover ? <Image source={{ uri: cover }} style={{ width: COVER, height: COVER }} resizeMode="cover" /> : null}
          {isPlaying ? <PlayingArtworkIndicator size={COVER} borderRadius={RADIUS} /> : null}
        </View>
      </View>
      <View style={{ marginLeft: offset, marginTop: verticalScale(8) }}>
        <MyText fontSize={moderateScale(13)} weight="700" color={isActive ? accent : onSurface} numberOfLines={1}>
          {name}
        </MyText>
        <MyText fontSize={moderateScale(11)} weight="500" color={textMuted} numberOfLines={1}>
          {artists}
        </MyText>
      </View>
    </Pressable>
  );
});

/**
 * Home → "Trending songs": the top 10 of the charts in the listener's languages
 * (their first language leads), each with its number behind the cover: huge for number one, small for the rest.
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
        contentContainerStyle={{ paddingHorizontal: ROW_SIDE, gap: GAP }}
      >
        {songs.slice(0, VISIBLE_SONGS).map((song, index) => (
          <TrendingSongCard key={song.id} song={song} rank={index + 1} onPlay={onPlay} />
        ))}
      </ScrollView>
    </YStack>
  );
}
