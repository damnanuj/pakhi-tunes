import { memo, useCallback, useMemo } from "react";
import { Image, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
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
import { useShowRowSkeleton } from "src/features/Home/store/homeRowsStore";
import { BecauseYouListenedSkeleton } from "../skeletons/PersonalRowSkeletons";
import type { BecauseSeed, BecauseSong } from "../types/homeRecs.types";
import { BECAUSE_LAYOUT, ROW_SIDE } from "../utils/rowLayout";

const MIN_SONGS = 4;
const {
  bannerRadius: BANNER_RADIUS,
  bannerPadding: BANNER_PADDING,
  seedCover: SEED_COVER,
  playSize: PLAY_SIZE,
  card: CARD,
  cardRadius: CARD_RADIUS,
  gap: GAP,
  railTop: RAIL_TOP,
} = BECAUSE_LAYOUT;
const RING = moderateScale(2);

/** → the history artwork is a small thumb; ask for the big one when the url allows */
const largeCover = (url: string) => url.replace("150x150", "500x500");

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
  // → only the playing card redraws on play / pause
  const isPlaying = usePlayerStore((s) => s.isPlaying && s.activeTrack?.id === song.id);
  const { accent, onSurface, surfaceSecondary } = themeColors.dark;
  const cover = getSongCoverUrl(song.image, "500x500");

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
      style={({ pressed }) => ({ width: CARD, opacity: pressed ? 0.88 : 1 })}
    >
      <View
        style={{
          width: CARD,
          height: CARD,
          borderRadius: CARD_RADIUS,
          borderWidth: RING,
          borderColor: isActive ? accent : "transparent",
          overflow: "hidden",
          backgroundColor: surfaceSecondary,
        }}
      >
        {cover ? <Image source={{ uri: cover }} style={styles.fill} resizeMode="cover" /> : null}
        {isPlaying ? (
          <PlayingArtworkIndicator size={CARD - RING * 2} borderRadius={CARD_RADIUS - RING} />
        ) : null}
      </View>
      <MyText
        fontSize={moderateScale(12)}
        weight="700"
        color={isActive ? accent : onSurface}
        numberOfLines={1}
        mt={verticalScale(7)}
      >
        {decodeHtmlEntities(song.name)}
      </MyText>
      {/* → why this song: "Fans also play", "Same artist"… */}
      <MyText fontSize={moderateScale(10.5)} weight="600" color={accent} numberOfLines={1} style={{ opacity: 0.85 }}>
        {song.reason}
      </MyText>
    </Pressable>
  );
});

/** → the seed song as a banner: its own cover, blurred, is the background */
function SeedBanner({
  seed,
  count,
  showPause,
  onPlay,
}: {
  seed: BecauseSeed;
  count: number;
  showPause: boolean;
  onPlay: () => void;
}) {
  const { accent, onAccent, onSurface, surface, surfaceSecondary } = themeColors.dark;
  const seedName = decodeHtmlEntities(seed.name);
  const cover = seed.image ? largeCover(seed.image) : "";
  const PlayIcon = showPause ? Pause : Play;

  return (
    <View
      style={{
        marginHorizontal: ROW_SIDE,
        borderRadius: BANNER_RADIUS,
        overflow: "hidden",
        backgroundColor: surface,
      }}
    >
      {cover ? <Image source={{ uri: cover }} style={styles.fill} blurRadius={28} resizeMode="cover" /> : null}
      <LinearGradient
        colors={["rgba(0,0,0,0.35)", "rgba(0,0,0,0.78)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <XStack items="center" gap={scale(14)} p={BANNER_PADDING}>
        <View
          style={{
            width: SEED_COVER,
            height: SEED_COVER,
            borderRadius: moderateScale(10),
            overflow: "hidden",
            backgroundColor: surfaceSecondary,
          }}
        >
          {cover ? <Image source={{ uri: cover }} style={styles.fill} resizeMode="cover" /> : null}
        </View>

        <YStack flex={1} gap={verticalScale(2)}>
          <MyText fontSize={moderateScale(11)} weight="600" color={onSurface} numberOfLines={1} style={{ opacity: 0.7 }}>
            Because you listened to
          </MyText>
          <MyText fontSize={moderateScale(17)} weight="800" color={onSurface} numberOfLines={1}>
            {seedName}
          </MyText>
          <MyText fontSize={moderateScale(12)} weight="500" color={onSurface} numberOfLines={1} style={{ opacity: 0.7 }}>
            {decodeHtmlEntities(seed.artist)} · {count} songs
          </MyText>
        </YStack>

        <Pressable
          onPress={onPlay}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={showPause ? "Pause" : `Play songs like ${seedName}`}
          style={({ pressed }) => ({
            width: PLAY_SIZE,
            height: PLAY_SIZE,
            borderRadius: PLAY_SIZE / 2,
            backgroundColor: accent,
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <PlayIcon
            size={moderateScale(18)}
            color={onAccent}
            fill={onAccent}
            style={showPause ? undefined : { marginLeft: moderateScale(2) }}
          />
        </Pressable>
      </XStack>
    </View>
  );
}

/**
 * Home → "Because you listened to X": a banner for the seed song and a rail of
 * smaller covers, each with a short reason. Never repeats the Daily Mixes.
 * Hidden until there is a seed; the skeleton shows only for listeners who had the row before.
 */
export default function BecauseYouListenedRow({ bottomGap = 0 }: { bottomGap?: number }) {
  const query = useBecauseYouListened();
  useRefetchStaleOnFocus(query);
  const { playSongFromQueue, togglePlayPause } = usePlayback();

  const seed = query.data?.seed ?? null;
  const songs = useMemo(() => query.data?.results ?? [], [query.data]);

  // → named queue; when the 12 run out, radio carries on from the seed
  const source = useMemo<QueueSource | null>(
    () =>
      seed
        ? {
            type: "recommendations",
            seedSongId: seed.id,
            name: `Because you listened to ${decodeHtmlEntities(seed.name)}`,
          }
        : null,
    [seed]
  );
  const isThisQueue = usePlayerStore((s) => sourcesMatch(s.queueSource, source));
  const isQueuePlaying = usePlayerStore((s) => s.isPlaying && sourcesMatch(s.queueSource, source));

  const onPlayAll = useCallback(() => {
    if (!source) return;
    if (isThisQueue) {
      void togglePlayPause();
      return;
    }
    void playSongFromQueue(songs, 0, source);
  }, [isThisQueue, playSongFromQueue, songs, source, togglePlayPause]);

  const showSkeleton = useShowRowSkeleton("because", query, songs.length >= MIN_SONGS);

  if (showSkeleton) return <BecauseYouListenedSkeleton bottomGap={bottomGap} />;
  if (!seed || !source || songs.length < MIN_SONGS) return null;

  return (
    <YStack style={{ marginBottom: bottomGap }}>
      <SeedBanner seed={seed} count={songs.length} showPause={isQueuePlaying} onPlay={onPlayAll} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginTop: RAIL_TOP }}
        contentContainerStyle={{ paddingHorizontal: ROW_SIDE, gap: GAP }}
      >
        {songs.map((song, index) => (
          <BecauseCard key={song.id} song={song} index={index} songs={songs} source={source} />
        ))}
      </ScrollView>
    </YStack>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
});
