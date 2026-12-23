import { memo, useCallback, useMemo } from "react";
import { Image, Pressable, ScrollView, View } from "react-native";
import { Pause, Play } from "@tamagui/lucide-icons";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { decodeHtmlEntities } from "src/utils/functions/decodeHtmlEntities";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import { usePlayback } from "src/features/Player/context/PlayerContext";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { sourcesMatch } from "src/features/Player/utils/queueHelpers";
import type { QueueSource } from "src/features/Player/types";
import { PlayingArtworkIndicator } from "src/features/ArtistSongs/components/PlayingArtworkIndicator";
import { useRefetchStaleOnFocus } from "../hooks/useRefetchStaleOnFocus";
import { useBecauseYouListened } from "../queries/homeRecsQuery";
import type { BecauseSong } from "../types/homeRecs.types";

const MIN_SONGS = 4;
const CARD_WIDTH = scale(132);
const ART_RADIUS = moderateScale(16);
const RING = moderateScale(2);
const SEED_SIZE = moderateScale(44);

const BecauseCard = memo(function BecauseCard({
  song,
  index,
  songs,
  source,
}: {
  song: BecauseSong;
  index: number;
  songs: BecauseSong[];
  source: QueueSource;
}) {
  const { playSongFromQueue, togglePlayPause } = usePlayback();
  const isActive = usePlayerStore((s) => s.activeTrack?.id === song.id);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const { accent, onSurface, surfaceSecondary, textMuted } = themeColors.dark;
  const cover = getSongCoverUrl(song.image, "500x500");
  const artists = song.artists.primary.map((artist) => artist.name).join(", ");

  const onPress = useCallback(() => {
    if (isActive) {
      void togglePlayPause();
      return;
    }
    void playSongFromQueue(songs, index, source);
  }, [index, isActive, playSongFromQueue, songs, source, togglePlayPause]);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${decodeHtmlEntities(song.name)}, ${song.reason}`}
      style={({ pressed }) => ({ width: CARD_WIDTH, opacity: pressed ? 0.88 : 1 })}
    >
      <View
        style={{
          width: CARD_WIDTH,
          height: CARD_WIDTH,
          borderRadius: ART_RADIUS,
          borderWidth: RING,
          borderColor: isActive ? accent : "transparent",
          overflow: "hidden",
          backgroundColor: surfaceSecondary,
        }}
      >
        {cover ? (
          <Image source={{ uri: cover }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
        ) : null}
        {isActive && isPlaying ? (
          <PlayingArtworkIndicator size={CARD_WIDTH - RING * 2} borderRadius={ART_RADIUS - RING} />
        ) : null}
        {/* → why this song: "Fans also play", "Same artist"… */}
        <View
          style={{
            position: "absolute",
            top: scale(8),
            left: scale(8),
            maxWidth: CARD_WIDTH - scale(16),
            paddingHorizontal: scale(8),
            paddingVertical: verticalScale(3),
            borderRadius: 999,
            backgroundColor: "rgba(0,0,0,0.62)",
          }}
        >
          <MyText fontSize={moderateScale(10)} weight="600" color={onSurface} numberOfLines={1}>
            {song.reason}
          </MyText>
        </View>
      </View>

      <MyText
        fontSize={moderateScale(13)}
        weight="700"
        color={isActive ? accent : onSurface}
        numberOfLines={1}
        mt={verticalScale(8)}
      >
        {decodeHtmlEntities(song.name)}
      </MyText>
      <MyText fontSize={moderateScale(12)} weight="500" color={textMuted} numberOfLines={1}>
        {decodeHtmlEntities(artists)}
      </MyText>
    </Pressable>
  );
});

/**
 * Home → "Because you listened to X": songs around the latest real listen,
 * each with a short reason. Never repeats the Daily Mixes. Hidden until there is a seed.
 */
export default function BecauseYouListenedRow({ bottomGap = 0 }: { bottomGap?: number }) {
  const query = useBecauseYouListened();
  useRefetchStaleOnFocus(query);
  const { playSongFromQueue, togglePlayPause } = usePlayback();
  const { accent, onSurface, surfaceSecondary, textMuted } = themeColors.dark;

  const seed = query.data?.seed ?? null;
  const songs = useMemo(() => query.data?.results ?? [], [query.data]);
  const seedName = decodeHtmlEntities(seed?.name ?? "");

  // → named queue; when the 12 run out, radio carries on from the seed
  const source = useMemo<QueueSource | null>(
    () =>
      seed ? { type: "recommendations", seedSongId: seed.id, name: `Because you listened to ${seedName}` } : null,
    [seed, seedName]
  );
  const isThisQueue = usePlayerStore((s) => sourcesMatch(s.queueSource, source));
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const showPause = isThisQueue && isPlaying;
  const PlayIcon = showPause ? Pause : Play;

  const onPlayAll = useCallback(() => {
    if (!source) return;
    if (isThisQueue) {
      void togglePlayPause();
      return;
    }
    void playSongFromQueue(songs, 0, source);
  }, [isThisQueue, playSongFromQueue, songs, source, togglePlayPause]);

  if (!seed || !source || songs.length < MIN_SONGS) return null;

  return (
    <YStack style={{ marginBottom: bottomGap }}>
      <XStack items="center" gap={scale(12)} px={scale(20)} mb={verticalScale(14)}>
        <View
          style={{
            width: SEED_SIZE,
            height: SEED_SIZE,
            borderRadius: moderateScale(8),
            overflow: "hidden",
            backgroundColor: surfaceSecondary,
          }}
        >
          {seed.image ? (
            <Image source={{ uri: seed.image }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
          ) : null}
        </View>
        <YStack flex={1}>
          <MyText fontSize={moderateScale(12)} weight="500" color={textMuted} numberOfLines={1}>
            Because you listened to
          </MyText>
          <MyText fontSize={moderateScale(17)} weight="700" color={onSurface} numberOfLines={1}>
            {seedName}
          </MyText>
        </YStack>
        <Pressable
          onPress={onPlayAll}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={showPause ? "Pause" : `Play songs like ${seedName}`}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: scale(6),
            paddingHorizontal: scale(14),
            paddingVertical: verticalScale(6),
            borderRadius: 999,
            borderWidth: 1.5,
            borderColor: accent,
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <PlayIcon size={moderateScale(13)} color={accent} fill={accent} />
          <MyText fontSize={moderateScale(13)} weight="700" color={accent}>
            {showPause ? "Pause" : "Play"}
          </MyText>
        </Pressable>
      </XStack>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: scale(20), gap: scale(14) }}
      >
        {songs.map((song, index) => (
          <BecauseCard key={song.id} song={song} index={index} songs={songs} source={source} />
        ))}
      </ScrollView>
    </YStack>
  );
}
