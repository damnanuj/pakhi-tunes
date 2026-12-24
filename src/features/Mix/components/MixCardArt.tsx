import { useMemo } from "react";
import { Image, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Defs, Pattern, RadialGradient, Rect, Stop } from "react-native-svg";
import MyText from "src/components/MyText";
import { moderateScale, scale, SCREEN_WIDTH } from "src/utils/functions/dimensions";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import type { ArtistSong } from "src/types/artistSongs.types";

// → shared with MadeForYouSkeleton, so loading looks exactly like the cards
export const MIX_ROW_SIDE = scale(20);
export const MIX_CARD_GAP = scale(10);
/** → the 3 mixes fill the screen's width, so the row never scrolls */
export const MIX_CARD_COUNT = 3;
export const MIX_CARD_WIDTH = Math.floor(
  (SCREEN_WIDTH - MIX_ROW_SIDE * 2 - MIX_CARD_GAP * (MIX_CARD_COUNT - 1)) / MIX_CARD_COUNT
);
export const MIX_CARD_RADIUS = moderateScale(14);

// → fixed colour per mix, so Daily Mix 1 always looks the same: deep violet · teal · coral-red
const MIX_COLOURS = [
  ["#6A40B8", "#2A1550"],
  ["#148089", "#06363A"],
  ["#B5434F", "#4D1520"],
] as const;

// → wide, faint diagonal bands: texture, not stripes
const BAND_REPEAT = 20;
const BAND_WIDTH = 10;

/** Parts of the card's width. The front cover stands before two smaller, tilted ones. */
const FRONT = 0.5;
const BACK = 0.4;
const COVERS_CENTER_X = 0.52;
const COVERS_BOTTOM = 0.09;
const BACK_TILT = [
  { rotate: "-10deg", x: -0.2 },
  { rotate: "10deg", x: 0.2 },
] as const;

type Props = {
  /** "mix-1"… → colour and the number */
  mixKey: string;
  songs: ArtistSong[];
  size: number;
};

const numberOf = (mixKey: string) => Number(mixKey.split("-")[1]) || 1;

/** → one song per different artwork */
function songsWithOwnCover(songs: ArtistSong[], count: number) {
  const seen = new Set<string>();
  return songs
    .filter((song) => {
      const cover = getSongCoverUrl(song.image, "150x150");
      return Boolean(cover) && !seen.has(cover) && Boolean(seen.add(cover));
    })
    .slice(0, count);
}

/** Daily Mix card art: deep colour with faint bands, the mix number, one large cover with two peeking out behind it. */
export default function MixCardArt({ mixKey, songs, size }: Props) {
  const number = numberOf(mixKey);
  const [from, to] = MIX_COLOURS[(number - 1) % MIX_COLOURS.length];
  const [front, ...back] = useMemo(() => songsWithOwnCover(songs, 1 + BACK_TILT.length), [songs]);
  const bandsId = `mix-bands-${mixKey}`;
  const glowId = `mix-glow-${mixKey}`;

  // → every cover shares one centre, low in the card
  const centerX = size * COVERS_CENTER_X;
  const centerY = size * (1 - COVERS_BOTTOM - FRONT / 2);
  const place = (part: number, shiftX = 0) => ({
    position: "absolute" as const,
    width: size * part,
    height: size * part,
    left: centerX + size * (shiftX - part / 2),
    top: centerY - (size * part) / 2,
  });

  return (
    <View style={{ width: size, height: size, borderRadius: MIX_CARD_RADIUS, overflow: "hidden", backgroundColor: to }}>
      <LinearGradient colors={[from, to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />

      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern
            id={bandsId}
            patternUnits="userSpaceOnUse"
            width={BAND_REPEAT}
            height={BAND_REPEAT}
            patternTransform="rotate(-35)"
          >
            <Rect x={0} y={0} width={BAND_WIDTH} height={BAND_REPEAT} fill="#FFFFFF" fillOpacity={0.035} />
          </Pattern>
          {/* → light behind the covers lifts them off the card */}
          <RadialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.26} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={size} height={size} fill={`url(#${bandsId})`} />
        <Circle cx={centerX} cy={centerY} r={size * 0.55} fill={`url(#${glowId})`} />
      </Svg>

      <MyText
        fontSize={size * 0.3}
        weight="900"
        color="#FFFFFF"
        style={{ position: "absolute", left: size * 0.09, top: size * 0.04, lineHeight: size * 0.38, opacity: 0.6 }}
      >
        {number}
      </MyText>

      {back.map((song, i) => (
        <Image
          key={song.id}
          source={{ uri: getSongCoverUrl(song.image, "150x150") }}
          resizeMode="cover"
          style={[
            place(BACK, BACK_TILT[i].x),
            { borderRadius: moderateScale(6), opacity: 0.75, transform: [{ rotate: BACK_TILT[i].rotate }] },
          ]}
        />
      ))}
      {front ? (
        <View style={[place(FRONT), styles.front, { backgroundColor: to }]}>
          <Image source={{ uri: getSongCoverUrl(front.image, "500x500") }} resizeMode="cover" style={styles.frontImage} />
        </View>
      ) : null}
    </View>
  );
}

const FRONT_RADIUS = moderateScale(8);

const styles = StyleSheet.create({
  // → the shadow separates it from the covers behind
  front: {
    borderRadius: FRONT_RADIUS,
    elevation: 8,
    shadowColor: "#000000",
    shadowOpacity: 0.45,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  frontImage: { width: "100%", height: "100%", borderRadius: FRONT_RADIUS },
});
