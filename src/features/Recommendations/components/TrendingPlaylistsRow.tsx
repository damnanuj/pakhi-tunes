import { useCallback } from "react";
import { Pressable, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { useTrendingPlaylists } from "../queries/homeRecsQuery";
import { useRefetchStaleOnFocus } from "../hooks/useRefetchStaleOnFocus";
import type { TrendingPlaylist } from "../types/homeRecs.types";
import { PlaylistDeckCard } from "./PlaylistDeckCard";

const MIN_ITEMS = 3;
const COVER = moderateScale(132);
const GAP = scale(14);

/**
 * Home → "Trending playlists": trending playlists of the listener's languages,
 * always a blend (DNA / listening first, padded with Hindi, Punjabi, English),
 * as stacked-deck cards. Tap opens the playlist, See All opens every one of them.
 * Hidden below 3 playlists.
 */
export default function TrendingPlaylistsRow({ bottomGap = 0 }: { bottomGap?: number }) {
  const router = useRouter();
  const query = useTrendingPlaylists();
  const { data } = query;
  // → a full listen marks it stale (learned languages moved): refresh when Home is back in focus
  useRefetchStaleOnFocus(query);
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
      <XStack justify="space-between" items="center" mb={verticalScale(12)} px={scale(20)}>
        <MyText fontSize={moderateScale(18)} fontWeight="600" color={themeColors.dark.onSurface}>
          Trending playlists
        </MyText>
        <Pressable onPress={() => router.push("/home/trending-playlists" as never)} hitSlop={8}>
          <MyText fontSize={moderateScale(14)} color={themeColors.dark.accent}>
            See All
          </MyText>
        </Pressable>
      </XStack>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: scale(20), gap: GAP }}
      >
        {playlists.map((playlist) => (
          <PlaylistDeckCard key={playlist.id} playlist={playlist} coverSize={COVER} onOpen={onOpen} />
        ))}
      </ScrollView>
    </YStack>
  );
}
