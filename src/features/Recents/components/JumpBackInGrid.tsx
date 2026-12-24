import { memo, useCallback } from "react";
import { Image, Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, SCREEN_WIDTH, verticalScale } from "src/utils/functions/dimensions";
import { decodeHtmlEntities } from "src/utils/functions/decodeHtmlEntities";
import { usePlayback } from "src/features/Player/context/PlayerContext";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { PlayingArtworkIndicator } from "src/features/ArtistSongs/components/PlayingArtworkIndicator";
import { navigateToLibraryTab } from "src/features/Library/utils/navigateToLibraryTab";
import { MAX_RECENT_CONTEXTS, useRecentContextsStore } from "../store/recentContextsStore";
import type { RecentContext, RecentContextKind } from "../types/recents.types";
import { recentContextKey } from "../utils/recentContext";

const MIN_TILES = 2;
const SIDE_PADDING = scale(20);
const GAP = scale(10);
const TILE_WIDTH = (SCREEN_WIDTH - SIDE_PADDING * 2 - GAP) / 2;
// → an odd last tile spans both columns, so the grid never shows a gap
const WIDE_TILE_WIDTH = TILE_WIDTH * 2 + GAP;
const TILE_HEIGHT = moderateScale(58);
const RADIUS = moderateScale(10);

const KIND_LABEL: Record<RecentContextKind, string> = {
  album: "Album",
  playlist: "Playlist",
  userPlaylist: "Your playlist",
  artist: "Artist",
  mix: "Daily Mix",
  genre: "Genre",
  favorites: "Liked songs",
  song: "Song",
};

const JUMP_BACK_IN_SOURCE = { type: "history" as const, name: "Jump back in" };

/** → circle for artists, 2×2 collage for 4 covers, else one cover flush to the edge */
function TileArtwork({ context, isPlaying }: { context: RecentContext; isPlaying: boolean }) {
  const { surfaceSecondary } = themeColors.dark;
  const isArtist = context.kind === "artist";
  const size = TILE_HEIGHT;
  const inner = isArtist ? size - moderateScale(14) : size;
  const tiles = context.images.length >= 4 ? context.images.slice(0, 4) : context.images.slice(0, 1);
  const tileSize = tiles.length === 4 ? inner / 2 : inner;
  const radius = isArtist ? inner / 2 : 0;

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <View
        style={{
          width: inner,
          height: inner,
          borderRadius: radius,
          overflow: "hidden",
          flexDirection: "row",
          flexWrap: "wrap",
          backgroundColor: surfaceSecondary,
        }}
      >
        {tiles.map((uri) => (
          <Image key={uri} source={{ uri }} style={{ width: tileSize, height: tileSize }} resizeMode="cover" />
        ))}
      </View>
      {isPlaying ? (
        <View style={{ position: "absolute", left: (size - inner) / 2, top: (size - inner) / 2 }}>
          <PlayingArtworkIndicator size={inner} borderRadius={radius} />
        </View>
      ) : null}
    </View>
  );
}

const JumpBackInTile = memo(function JumpBackInTile({
  context,
  isActive,
  isPlaying,
  wide = false,
}: {
  context: RecentContext;
  isActive: boolean;
  isPlaying: boolean;
  wide?: boolean;
}) {
  const router = useRouter();
  const { playSongFromQueue } = usePlayback();
  const remove = useRecentContextsStore((s) => s.remove);
  const { accent, onSurface, surface, textMuted } = themeColors.dark;

  const onPress = useCallback(() => {
    const { kind, id, name } = context;
    switch (kind) {
      case "album":
        router.push({ pathname: "/home/album/[id]", params: { id } });
        return;
      case "artist":
        router.push({ pathname: "/home/top-artists/[id]", params: { id, name } });
        return;
      case "playlist":
        router.push({ pathname: "/home/playlist/[id]", params: { id, name } } as never);
        return;
      case "userPlaylist":
        router.push({ pathname: "/library/playlist/[id]", params: { id, name } } as never);
        return;
      case "genre":
        router.push({ pathname: "/home/genres/[slug]", params: { slug: id, name } });
        return;
      case "mix":
        router.push(`/home/mix/${id}` as never);
        return;
      case "favorites":
        navigateToLibraryTab(router, "favorites");
        return;
      case "song":
        // → radio carries on after the song, like any single play
        if (context.song) void playSongFromQueue([context.song], 0, JUMP_BACK_IN_SOURCE);
    }
  }, [context, playSongFromQueue, router]);

  const caption = context.kind === "song" ? `Song · ${context.subtitle}` : KIND_LABEL[context.kind];

  return (
    <Pressable
      onPress={onPress}
      onLongPress={() => remove(context.key)}
      delayLongPress={450}
      accessibilityRole="button"
      accessibilityLabel={`${context.name}, ${caption}`}
      accessibilityHint="Long press to remove from Jump back in"
      style={({ pressed }) => ({
        width: wide ? WIDE_TILE_WIDTH : TILE_WIDTH,
        height: TILE_HEIGHT,
        borderRadius: RADIUS,
        overflow: "hidden",
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: surface,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <TileArtwork context={context} isPlaying={isPlaying} />
      <YStack flex={1} px={scale(10)} gap={verticalScale(2)}>
        <MyText
          fontSize={moderateScale(12.5)}
          weight="700"
          color={isActive ? accent : onSurface}
          numberOfLines={wide ? 1 : 2}
          style={{ lineHeight: moderateScale(15) }}
        >
          {decodeHtmlEntities(context.name)}
        </MyText>
        <MyText fontSize={moderateScale(11)} weight="500" color={textMuted} numberOfLines={1}>
          {decodeHtmlEntities(caption)}
        </MyText>
      </YStack>
    </Pressable>
  );
});

/**
 * Home → "Jump back in": recent albums, playlists, artists, mixes and songs
 * from this device, as a 2-column shortcut grid (6 tiles, 3 rows max). With an odd
 * count the last tile spans the full width. Hidden below 2 tiles.
 */
export default function JumpBackInGrid({ bottomGap = 0 }: { bottomGap?: number }) {
  const contexts = useRecentContextsStore((s) => s.contexts);
  const activeKey = usePlayerStore((s) => recentContextKey(s.queueSource, s.activeTrack?.id));
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  // → newest first; older devices may still hold more until the next play trims them
  const tiles = contexts.slice(0, MAX_RECENT_CONTEXTS);

  if (tiles.length < MIN_TILES) return null;

  return (
    <YStack style={{ marginBottom: bottomGap }} px={SIDE_PADDING}>
      <MyText
        fontSize={moderateScale(18)}
        fontWeight="600"
        color={themeColors.dark.onSurface}
        mb={verticalScale(14)}
      >
        Jump back in
      </MyText>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: GAP }}>
        {tiles.map((context, index) => (
          <JumpBackInTile
            key={context.key}
            context={context}
            isActive={context.key === activeKey}
            // → only the playing tile redraws on play / pause
            isPlaying={isPlaying && context.key === activeKey}
            wide={tiles.length % 2 === 1 && index === tiles.length - 1}
          />
        ))}
      </View>
    </YStack>
  );
}
