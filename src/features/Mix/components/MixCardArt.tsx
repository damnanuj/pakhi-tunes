import { useMemo } from "react";
import { Image, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Defs, Pattern, RadialGradient, Rect, Stop } from "react-native-svg";
import MyText from "src/components/MyText";
import { moderateScale, scale } from "src/utils/functions/dimensions";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import type { ArtistSong } from "src/types/artistSongs.types";

// → shared with MadeForYouSkeleton, so loading looks exactly like the cards
export const MIX_CARD_WIDTH = scale(150);
export const MIX_CARD_GAP = scale(14);
export const MIX_CARD_RADIUS = moderateScale(12);

// → fixed colour per mix, so Daily Mix 1 always looks the same: deep violet · teal · coral-red
const MIX_COLOURS = [
  ["#5B34A0", "#2A1550"],
  ["#11727A", "#06363A"],
  ["#A33A48", "#4D1520"],
] as const;

// → soft diagonal bands: 6px band, 10px gap
const BAND_REPEAT = 16;
const BAND_WIDTH = 6;
const COVER_COUNT = 3;
// → fanned like photos dropped on the card: left, back, right
const FAN = [
  { rotate: "-12deg", x: -0.36, y: 0.06 },
  { rotate: "8deg", x: 0.36, y: 0.04 },
  { rotate: "0deg", x: 0, y: -0.04 },
] as const;

type Props = {
  /** "mix-1"… → colour and the big number */
  mixKey: string;
  songs: ArtistSong[];
  size: number;
};

const numberOf = (mixKey: string) => Number(mixKey.split("-")[1]) || 1;

/** Daily Mix card art: deep colour, soft diagonal bands with a glow and rings, the mix number, 3 fanned covers. */
export default function MixCardArt({ mixKey, songs, size }: Props) {
  const number = numberOf(mixKey);
  const [from, to] = MIX_COLOURS[(number - 1) % MIX_COLOURS.length];
  const covers = useMemo(
    () =>
      [...new Set(songs.map((song) => getSongCoverUrl(song.image, "150x150")).filter(Boolean))].slice(
        0,
        COVER_COUNT
      ),
    [songs]
  );
  const coverSize = size * 0.4;
  const bandsId = `mix-bands-${mixKey}`;
  const glowId = `mix-glow-${mixKey}`;

  return (
    <View style={{ width: size, height: size, borderRadius: MIX_CARD_RADIUS, overflow: "hidden" }}>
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
            <Rect x={0} y={0} width={BAND_WIDTH} height={BAND_REPEAT} fill="#FFFFFF" fillOpacity={0.06} />
          </Pattern>
          {/* → light falls on the covers, the top-left corner stays deep for the number */}
          <RadialGradient id={glowId} cx="78%" cy="80%" r="65%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.22} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={size} height={size} fill={`url(#${bandsId})`} />
        <Circle cx={size * 0.78} cy={size * 0.8} r={size * 0.65} fill={`url(#${glowId})`} />
        {/* → two thin rings around the covers, like a record groove */}
        <Circle cx={size * 0.82} cy={size * 0.86} r={size * 0.5} stroke="#FFFFFF" strokeOpacity={0.1} strokeWidth={1} fill="none" />
        <Circle cx={size * 0.82} cy={size * 0.86} r={size * 0.68} stroke="#FFFFFF" strokeOpacity={0.06} strokeWidth={1} fill="none" />
      </Svg>

      {/* → fully inside the card, readable but still behind everything */}
      <MyText
        fontSize={size * 0.46}
        weight="800"
        color="#FFFFFF"
        style={{
          position: "absolute",
          left: size * 0.09,
          top: size * 0.04,
          lineHeight: size * 0.54,
          opacity: 0.3,
        }}
      >
        {number}
      </MyText>

      {/* → bottom-right corner; back covers first, the front one last */}
      <View
        style={{
          position: "absolute",
          right: 0,
          width: size * 0.8,
          bottom: size * 0.1,
          height: coverSize,
          alignItems: "center",
        }}
      >
        {covers.map((uri, i) => {
          const fan = FAN[covers.length === 1 ? 2 : i] ?? FAN[2];
          return (
            <Image
              key={uri}
              source={{ uri }}
              resizeMode="cover"
              style={{
                position: "absolute",
                width: coverSize,
                height: coverSize,
                borderRadius: moderateScale(6),
                borderWidth: 1.5,
                borderColor: "rgba(255,255,255,0.85)",
                transform: [
                  { translateX: fan.x * coverSize },
                  { translateY: fan.y * coverSize },
                  { rotate: fan.rotate },
                ],
              }}
            />
          );
        })}
      </View>
    </View>
  );
}
