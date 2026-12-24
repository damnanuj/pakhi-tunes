import { memo } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Pause, Play } from "@tamagui/lucide-icons";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { decodeHtmlEntities } from "src/utils/functions/decodeHtmlEntities";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { PlayingArtworkIndicator } from "src/features/ArtistSongs/components/PlayingArtworkIndicator";
import type { ArtistSong } from "src/types/artistSongs.types";
import { PODIUM_LAYOUT } from "../utils/rowLayout";

const { big: BIG, small: SMALL, gap: GAP, bigRadius: BIG_RADIUS, smallRadius: SMALL_RADIUS } = PODIUM_LAYOUT;
const PLAY_SIZE = moderateScale(34);
const BIG_FADE = ["transparent", "rgba(0,0,0,0.88)"] as const;
const SMALL_FADE = ["transparent", "rgba(0,0,0,0.85)"] as const;

type CardProps = {
  song: ArtistSong;
  rank: number;
  onPlay: (song: ArtistSong) => void;
};

/** → only the playing card redraws on play / pause */
function useSongState(id: string) {
  const isActive = usePlayerStore((s) => s.activeTrack?.id === id);
  const isPlaying = usePlayerStore((s) => s.isPlaying && s.activeTrack?.id === id);
  return { isActive, isPlaying };
}

function songText(song: ArtistSong) {
  return {
    name: decodeHtmlEntities(song.name),
    artists: decodeHtmlEntities(song.artists?.primary?.map((artist) => artist.name).join(", ") ?? ""),
  };
}

/** → "#1" in the corner; the number one song gets it in yellow */
function RankTag({ rank, large = false }: { rank: number; large?: boolean }) {
  const { accent, onAccent, onSurface } = themeColors.dark;
  const isFirst = rank === 1;
  return (
    <View
      style={{
        position: "absolute",
        left: moderateScale(large ? 10 : 5),
        top: moderateScale(large ? 10 : 5),
        paddingHorizontal: moderateScale(large ? 8 : 5),
        paddingVertical: moderateScale(large ? 2 : 1),
        borderRadius: moderateScale(large ? 8 : 6),
        backgroundColor: isFirst ? accent : "rgba(0,0,0,0.62)",
      }}
    >
      <MyText fontSize={moderateScale(large ? 13 : 10)} weight="800" color={isFirst ? onAccent : onSurface}>
        #{rank}
      </MyText>
    </View>
  );
}

const BigCard = memo(function BigCard({ song, rank, onPlay }: CardProps) {
  const { isActive, isPlaying } = useSongState(song.id);
  const { accent, onAccent, onSurface, surface } = themeColors.dark;
  const { name, artists } = songText(song);
  const cover = getSongCoverUrl(song.image, "500x500");
  const PlayIcon = isPlaying ? Pause : Play;

  return (
    <Pressable
      onPress={() => onPlay(song)}
      accessibilityRole="button"
      accessibilityLabel={`Number ${rank}, ${name} by ${artists}`}
      style={({ pressed }) => ({
        width: BIG,
        height: BIG,
        borderRadius: BIG_RADIUS,
        overflow: "hidden",
        backgroundColor: surface,
        opacity: pressed ? 0.88 : 1,
      })}
    >
      {cover ? <Image source={{ uri: cover }} style={styles.fill} resizeMode="cover" /> : null}
      <LinearGradient colors={BIG_FADE} style={styles.bigFade} />
      <RankTag rank={rank} large />
      <XStack items="center" gap={scale(8)} style={styles.bigFooter}>
        <YStack flex={1}>
          <MyText fontSize={moderateScale(14)} weight="800" color={isActive ? accent : onSurface} numberOfLines={1}>
            {name}
          </MyText>
          <MyText fontSize={moderateScale(11)} weight="500" color={onSurface} numberOfLines={1} style={{ opacity: 0.75 }}>
            {artists}
          </MyText>
        </YStack>
        {/* → the whole card is the button; this only shows what a tap does */}
        <View style={[styles.play, { backgroundColor: accent }]}>
          <PlayIcon
            size={moderateScale(15)}
            color={onAccent}
            fill={onAccent}
            style={isPlaying ? undefined : { marginLeft: moderateScale(2) }}
          />
        </View>
      </XStack>
    </Pressable>
  );
});

const SmallCard = memo(function SmallCard({ song, rank, onPlay }: CardProps) {
  const { isActive, isPlaying } = useSongState(song.id);
  const { accent, onSurface, surface } = themeColors.dark;
  const { name, artists } = songText(song);
  const cover = getSongCoverUrl(song.image, "500x500");

  return (
    <Pressable
      onPress={() => onPlay(song)}
      accessibilityRole="button"
      accessibilityLabel={`Number ${rank}, ${name} by ${artists}`}
      style={({ pressed }) => ({
        width: SMALL,
        height: SMALL,
        borderRadius: SMALL_RADIUS,
        overflow: "hidden",
        backgroundColor: surface,
        opacity: pressed ? 0.88 : 1,
      })}
    >
      {cover ? <Image source={{ uri: cover }} style={styles.fill} resizeMode="cover" /> : null}
      {/* → no room for both: while it plays, the moving bars take the place of the name */}
      {isPlaying ? (
        <PlayingArtworkIndicator size={SMALL} borderRadius={SMALL_RADIUS} />
      ) : (
        <>
          <LinearGradient colors={SMALL_FADE} style={styles.smallFade} />
          <View style={styles.smallFooter}>
            <MyText fontSize={moderateScale(10)} weight="700" color={isActive ? accent : onSurface} numberOfLines={1}>
              {name}
            </MyText>
          </View>
        </>
      )}
      <RankTag rank={rank} />
    </Pressable>
  );
});

/** Five songs of a chart: the first one large, the next four in a 2×2 grid beside it. */
export default function PodiumBlock({
  songs,
  firstRank,
  onPlay,
}: {
  songs: ArtistSong[];
  firstRank: number;
  onPlay: (song: ArtistSong) => void;
}) {
  const [first, ...rest] = songs;

  return (
    <View style={{ flexDirection: "row", gap: GAP }}>
      <BigCard song={first} rank={firstRank} onPlay={onPlay} />
      <View style={{ width: SMALL * 2 + GAP, flexDirection: "row", flexWrap: "wrap", gap: GAP }}>
        {rest.map((song, index) => (
          <SmallCard key={song.id} song={song} rank={firstRank + index + 1} onPlay={onPlay} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
  bigFade: { position: "absolute", left: 0, right: 0, bottom: 0, height: "60%" },
  bigFooter: {
    position: "absolute",
    left: moderateScale(12),
    right: moderateScale(10),
    bottom: verticalScale(10),
  },
  play: {
    width: PLAY_SIZE,
    height: PLAY_SIZE,
    borderRadius: PLAY_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  smallFade: { position: "absolute", left: 0, right: 0, bottom: 0, height: "55%" },
  smallFooter: {
    position: "absolute",
    left: moderateScale(6),
    right: moderateScale(6),
    bottom: moderateScale(5),
  },
});
