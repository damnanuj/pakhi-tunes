import { memo, useCallback } from "react";
import { Image, Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { decodeHtmlEntities } from "src/utils/functions/decodeHtmlEntities";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import { useTrendingPlaylists } from "../queries/homeRecsQuery";
import type { TrendingPlaylist } from "../types/homeRecs.types";

const MIN_ITEMS = 3;
const COVER = moderateScale(132);
const RADIUS = moderateScale(12);
// → each card behind the cover sits this much higher and further right
const DECK_STEP = moderateScale(7);
const DECK_DEPTH = 2;
const CARD_WIDTH = COVER + DECK_STEP * DECK_DEPTH;
const GAP = scale(14);
// → the cards behind are the same cover, darker the further back they sit
const BACK_SHADE = ["rgba(0,0,0,0.5)", "rgba(0,0,0,0.72)"];

const languageLabel = (language: string) =>
  language ? language.charAt(0).toUpperCase() + language.slice(1) : "";

/** → "42 songs · Punjabi" */
function playlistSubtext(playlist: TrendingPlaylist): string {
  const count = playlist.songCount === 1 ? "1 song" : `${playlist.songCount} songs`;
  const language = languageLabel(playlist.language);
  return language ? `${count} · ${language}` : count;
}

const PlaylistDeckCard = memo(function PlaylistDeckCard({
  playlist,
  onOpen,
}: {
  playlist: TrendingPlaylist;
  onOpen: (playlist: TrendingPlaylist) => void;
}) {
  const { background, onSurface, surface, textMuted } = themeColors.dark;
  const cover = getSongCoverUrl(playlist.image, "500x500");
  const name = decodeHtmlEntities(playlist.name);
  const subtext = playlistSubtext(playlist);

  return (
    <Pressable
      onPress={() => onOpen(playlist)}
      accessibilityRole="button"
      accessibilityLabel={`${name} playlist, ${subtext}`}
      style={({ pressed }) => ({ width: CARD_WIDTH, opacity: pressed ? 0.85 : 1 })}
    >
      <View style={{ width: CARD_WIDTH, height: CARD_WIDTH }}>
        {/* → back to front: the furthest card is drawn first */}
        {Array.from({ length: DECK_DEPTH }, (_, i) => DECK_DEPTH - i).map((depth) => (
          <View
            key={depth}
            style={{
              position: "absolute",
              top: DECK_STEP * (DECK_DEPTH - depth),
              left: DECK_STEP * depth,
              width: COVER,
              height: COVER,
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
            width: COVER,
            height: COVER,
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

      <YStack mt={verticalScale(8)} style={{ width: COVER }}>
        <MyText fontSize={moderateScale(13)} weight="600" color={onSurface} numberOfLines={1}>
          {name}
        </MyText>
        <MyText fontSize={moderateScale(11)} weight="500" color={textMuted} numberOfLines={1} mt={verticalScale(2)}>
          {subtext}
        </MyText>
      </YStack>
    </Pressable>
  );
});

/**
 * Home → "Trending playlists": trending playlists of the listener's languages,
 * always a blend (DNA / listening first, padded with Hindi, Punjabi, English),
 * as stacked-deck cards. Tap opens the playlist. Hidden below 3 playlists.
 */
export default function TrendingPlaylistsRow({ bottomGap = 0 }: { bottomGap?: number }) {
  const router = useRouter();
  const { data } = useTrendingPlaylists();
  const playlists = data?.results ?? [];

  const onOpen = useCallback(
    (playlist: TrendingPlaylist) => {
      router.push({
        pathname: "/home/playlist/[id]",
        params: { id: playlist.id, name: playlist.name },
      });
    },
    [router]
  );

  if (playlists.length < MIN_ITEMS) return null;

  return (
    <YStack style={{ marginBottom: bottomGap }}>
      <MyText
        fontSize={moderateScale(18)}
        fontWeight="600"
        color={themeColors.dark.onSurface}
        mb={verticalScale(12)}
        px={scale(20)}
      >
        Trending playlists
      </MyText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: scale(20), gap: GAP }}
      >
        {playlists.map((playlist) => (
          <PlaylistDeckCard key={playlist.id} playlist={playlist} onOpen={onOpen} />
        ))}
      </ScrollView>
    </YStack>
  );
}
