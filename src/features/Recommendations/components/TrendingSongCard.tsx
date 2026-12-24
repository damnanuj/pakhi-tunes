import { memo } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Pause, Play } from "@tamagui/lucide-icons";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale } from "src/utils/functions/dimensions";
import { decodeHtmlEntities } from "src/utils/functions/decodeHtmlEntities";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { PlayingArtworkIndicator } from "src/features/ArtistSongs/components/PlayingArtworkIndicator";
import type { ArtistSong } from "src/types/artistSongs.types";
import { rankLayout } from "../utils/rowLayout";
import RankNumber, { rankOffset } from "./RankNumber";

const PLAY_SIZE = moderateScale(32);
const FADE = ["transparent", "rgba(0,0,0,0.88)"] as const;

/** Name, artist and a play button over the large cover. The whole card is the button. */
function LargeFooter({ name, artists, isActive, isPlaying }: { name: string; artists: string; isActive: boolean; isPlaying: boolean }) {
  const { accent, onAccent, onSurface } = themeColors.dark;
  const PlayIcon = isPlaying ? Pause : Play;
  return (
    <XStack items="center" gap={scale(8)} style={styles.largeFooter}>
      <YStack flex={1}>
        <MyText fontSize={moderateScale(14)} weight="800" color={isActive ? accent : onSurface} numberOfLines={1}>
          {name}
        </MyText>
        <MyText fontSize={moderateScale(11)} weight="500" color={onSurface} numberOfLines={1} style={{ opacity: 0.75 }}>
          {artists}
        </MyText>
      </YStack>
      <View style={[styles.play, { backgroundColor: accent }]}>
        <PlayIcon
          size={moderateScale(14)}
          color={onAccent}
          fill={onAccent}
          style={isPlaying ? undefined : { marginLeft: moderateScale(2) }}
        />
      </View>
    </XStack>
  );
}

/**
 * One song of the Trending podium, its number tucked behind the cover.
 * `numberSpace` = room left of the cover; cards of one column share it, so their covers line up.
 */
const TrendingSongCard = memo(function TrendingSongCard({
  song,
  rank,
  isLarge,
  numberSpace,
  onPlay,
}: {
  song: ArtistSong;
  rank: number;
  isLarge: boolean;
  numberSpace: number;
  onPlay: (song: ArtistSong) => void;
}) {
  const isActive = usePlayerStore((s) => s.activeTrack?.id === song.id);
  // → only the playing card redraws on play / pause
  const isPlaying = usePlayerStore((s) => s.isPlaying && s.activeTrack?.id === song.id);
  const { accent, onSurface, surface, textMuted } = themeColors.dark;
  const { cover: size, radius } = rankLayout(isLarge);
  const name = decodeHtmlEntities(song.name);
  const artists = decodeHtmlEntities(song.artists?.primary?.map((artist) => artist.name).join(", ") ?? "");
  const cover = getSongCoverUrl(song.image, "500x500");

  return (
    <Pressable
      onPress={() => onPlay(song)}
      accessibilityRole="button"
      accessibilityLabel={`Number ${rank}, ${name} by ${artists}`}
      style={({ pressed }) => ({ width: numberSpace + size, height: size, opacity: pressed ? 0.88 : 1 })}
    >
      <View style={{ position: "absolute", left: numberSpace - rankOffset(rank, isLarge), top: 0 }}>
        <RankNumber rank={rank} isLarge={isLarge} color={isLarge || rank <= 3 ? accent : textMuted} />
      </View>
      <View
        style={{
          marginLeft: numberSpace,
          width: size,
          height: size,
          borderRadius: radius,
          overflow: "hidden",
          backgroundColor: surface,
        }}
      >
        {cover ? <Image source={{ uri: cover }} style={styles.fill} resizeMode="cover" /> : null}
        {isPlaying && !isLarge ? (
          // → no room for both: while it plays, the moving bars take the place of the name
          <PlayingArtworkIndicator size={size} borderRadius={radius} />
        ) : (
          <>
            <LinearGradient colors={FADE} style={styles.fade} />
            {isLarge ? (
              <LargeFooter name={name} artists={artists} isActive={isActive} isPlaying={isPlaying} />
            ) : (
              <View style={styles.smallFooter}>
                <MyText fontSize={moderateScale(10)} weight="700" color={isActive ? accent : onSurface} numberOfLines={1}>
                  {name}
                </MyText>
              </View>
            )}
          </>
        )}
      </View>
    </Pressable>
  );
});

export default TrendingSongCard;

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0, height: "58%" },
  largeFooter: {
    position: "absolute",
    left: moderateScale(11),
    right: moderateScale(9),
    bottom: moderateScale(9),
  },
  play: {
    width: PLAY_SIZE,
    height: PLAY_SIZE,
    borderRadius: PLAY_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  smallFooter: {
    position: "absolute",
    left: moderateScale(6),
    right: moderateScale(6),
    bottom: moderateScale(5),
  },
});
