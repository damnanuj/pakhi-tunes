import { useMemo } from "react";
import { Image, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Defs, Line, Pattern, Rect } from "react-native-svg";
import MyText from "src/components/MyText";
import { moderateScale } from "src/utils/functions/dimensions";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import type { ArtistSong } from "src/types/artistSongs.types";

// → fixed colour per mix, so Daily Mix 1 always looks the same: deep violet · teal · coral-red
const MIX_COLOURS = [
  ["#5B34A0", "#2A1550"],
  ["#11727A", "#06363A"],
  ["#A33A48", "#4D1520"],
] as const;

const STRIPE_GAP = 9;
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

/** Daily Mix card art: deep colour, diagonal stripes, a big translucent number, 3 fanned covers. */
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
  const patternId = `mix-stripes-${mixKey}`;

  return (
    <View style={{ width: size, height: size, borderRadius: moderateScale(12), overflow: "hidden" }}>
      <LinearGradient colors={[from, to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />

      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern
            id={patternId}
            patternUnits="userSpaceOnUse"
            width={STRIPE_GAP}
            height={STRIPE_GAP}
            patternTransform="rotate(45)"
          >
            <Line x1="0" y1="0" x2="0" y2={STRIPE_GAP} stroke="#FFFFFF" strokeWidth={2} strokeOpacity={0.07} />
          </Pattern>
        </Defs>
        <Rect width={size} height={size} fill={`url(#${patternId})`} />
      </Svg>

      <MyText
        fontSize={size * 0.78}
        weight="800"
        color="#FFFFFF"
        style={{
          position: "absolute",
          left: size * 0.06,
          top: -size * 0.16,
          lineHeight: size * 0.95,
          opacity: 0.16,
        }}
      >
        {number}
      </MyText>

      {/* → back covers first, the front one last; kept left of the play button */}
      <View
        style={{
          position: "absolute",
          left: 0,
          width: size * 0.78,
          bottom: size * 0.12,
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
