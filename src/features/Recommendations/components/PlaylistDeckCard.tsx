import { memo } from "react";
import { Image, Pressable, View } from "react-native";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, verticalScale } from "src/utils/functions/dimensions";
import { decodeHtmlEntities } from "src/utils/functions/decodeHtmlEntities";
import { formatLanguageLabel } from "src/utils/functions/formatLanguageLabel";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import type { TrendingPlaylist } from "../types/homeRecs.types";

// → shared with PlaylistDeckSkeleton, so loading looks exactly like the cards
export const DECK_RADIUS = moderateScale(12);
// → each card behind the cover sits this much higher and further right
export const DECK_STEP = moderateScale(7);
export const DECK_DEPTH = 2;
const RADIUS = DECK_RADIUS;
// → the cards behind are the same cover, darker the further back they sit
const BACK_SHADE = ["rgba(0,0,0,0.5)", "rgba(0,0,0,0.72)"];

/** → the cover size that makes the whole deck (cover + cards behind) `width` wide */
export const deckCoverSize = (width: number) => width - DECK_STEP * DECK_DEPTH;

/** → "42 songs · Punjabi" */
function playlistSubtext(playlist: TrendingPlaylist): string {
  const count = playlist.songCount === 1 ? "1 song" : `${playlist.songCount} songs`;
  const language = playlist.language ? formatLanguageLabel(playlist.language) : "";
  return language ? `${count} · ${language}` : count;
}

/**
 * A playlist as a stacked deck: the cover in front, two darker copies peeking
 * out behind it, and "42 songs · Punjabi" below (the cover already shows the name).
 */
export const PlaylistDeckCard = memo(function PlaylistDeckCard({
  playlist,
  coverSize,
  onOpen,
}: {
  playlist: TrendingPlaylist;
  coverSize: number;
  onOpen: (playlist: TrendingPlaylist) => void;
}) {
  const { background, surface, textMuted } = themeColors.dark;
  const cover = getSongCoverUrl(playlist.image, "500x500");
  const name = decodeHtmlEntities(playlist.name);
  const subtext = playlistSubtext(playlist);
  const deckSize = coverSize + DECK_STEP * DECK_DEPTH;

  return (
    <Pressable
      onPress={() => onOpen(playlist)}
      accessibilityRole="button"
      accessibilityLabel={`${name} playlist, ${subtext}`}
      style={({ pressed }) => ({ width: deckSize, opacity: pressed ? 0.85 : 1 })}
    >
      <View style={{ width: deckSize, height: deckSize }}>
        {/* → back to front: the furthest card is drawn first */}
        {Array.from({ length: DECK_DEPTH }, (_, i) => DECK_DEPTH - i).map((depth) => (
          <View
            key={depth}
            style={{
              position: "absolute",
              top: DECK_STEP * (DECK_DEPTH - depth),
              left: DECK_STEP * depth,
              width: coverSize,
              height: coverSize,
              borderRadius: RADIUS,
              overflow: "hidden",
              backgroundColor: surface,
              borderWidth: 1,
              borderColor: background,
            }}
          >
            {cover ? (
              <Image source={{ uri: cover }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
            ) : null}
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: BACK_SHADE[depth - 1],
              }}
            />
          </View>
        ))}
        <View
          style={{
            position: "absolute",
            top: DECK_STEP * DECK_DEPTH,
            left: 0,
            width: coverSize,
            height: coverSize,
            borderRadius: RADIUS,
            overflow: "hidden",
            backgroundColor: surface,
          }}
        >
          {cover ? (
            <Image source={{ uri: cover }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
          ) : null}
        </View>
      </View>

      <MyText
        fontSize={moderateScale(12)}
        weight="500"
        color={textMuted}
        numberOfLines={1}
        mt={verticalScale(8)}
        style={{ width: coverSize }}
      >
        {subtext}
      </MyText>
    </Pressable>
  );
});
