import { memo, useCallback, useMemo } from "react";
import { Image, Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { decodeHtmlEntities } from "src/utils/functions/decodeHtmlEntities";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import { usePlayback } from "src/features/Player/context/PlayerContext";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import type { QueueSource } from "src/features/Player/types";
import { PlayingArtworkIndicator } from "src/features/ArtistSongs/components/PlayingArtworkIndicator";
import type { ArtistSong } from "src/types/artistSongs.types";
import { useRefetchStaleOnFocus } from "../hooks/useRefetchStaleOnFocus";
import { useNewFromArtists } from "../queries/homeRecsQuery";
import { useShowRowSkeleton } from "src/features/Home/store/homeRowsStore";
import { NewFromArtistsSkeleton } from "../skeletons/PersonalRowSkeletons";
import type { NewRelease } from "../types/homeRecs.types";
import { RELEASE_LAYOUT, ROW_SIDE } from "../utils/rowLayout";

const MIN_ITEMS = 3;
const {
  width: CARD_WIDTH,
  height: CARD_HEIGHT,
  gap: GAP,
  radius: RADIUS,
  avatar: AVATAR,
  titleGap: TITLE_GAP,
} = RELEASE_LAYOUT;
// → up to two weeks old gets the NEW pill
const NEW_PILL_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

const NEW_FROM_ARTISTS_SOURCE: QueueSource = { type: "newReleases", scope: "home", language: "your-artists" };

const KIND_LABEL: Record<NewRelease["kind"], string> = { song: "Song", single: "Single", album: "Album" };

/** → "3 days ago", "2 weeks ago", "12 Dec"; null when only the year is known */
function releasedWhen(releaseDate: string | null): { days: number; label: string } | null {
  const date = releaseDate ? new Date(releaseDate) : null;
  if (!date || Number.isNaN(date.getTime())) return null;
  const days = Math.max(0, Math.floor((Date.now() - date.getTime()) / DAY_MS));
  if (days === 0) return { days, label: "Today" };
  if (days === 1) return { days, label: "Yesterday" };
  if (days < 7) return { days, label: `${days} days ago` };
  if (days < 28) {
    const weeks = Math.floor(days / 7);
    return { days, label: weeks === 1 ? "1 week ago" : `${weeks} weeks ago` };
  }
  return { days, label: date.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) };
}

const ReleaseCard = memo(function ReleaseCard({
  release,
  onOpen,
}: {
  release: NewRelease;
  onOpen: (release: NewRelease) => void;
}) {
  const isActive = usePlayerStore((s) => Boolean(release.song) && s.activeTrack?.id === release.id);
  // → only the playing card redraws on play / pause
  const isPlaying = usePlayerStore((s) => s.isPlaying && s.activeTrack?.id === release.id);
  const { accent, onAccent, onSurface, surface, surfaceSecondary, textMuted } = themeColors.dark;
  const cover = getSongCoverUrl(release.image, "500x500");
  const avatar = getSongCoverUrl(release.artist.image ?? [], "150x150");
  const when = releasedWhen(release.releaseDate);
  const isNew = Boolean(when && when.days <= NEW_PILL_DAYS);
  const kind = KIND_LABEL[release.kind];
  const meta = when ? `${kind} · ${when.label}` : `${kind}${release.year ? ` · ${release.year}` : ""}`;

  return (
    <Pressable
      onPress={() => onOpen(release)}
      accessibilityRole="button"
      accessibilityLabel={`${decodeHtmlEntities(release.name)} by ${release.artist.name}, ${meta}`}
      style={({ pressed }) => ({
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        borderRadius: RADIUS,
        overflow: "hidden",
        flexDirection: "row",
        backgroundColor: surface,
        opacity: pressed ? 0.88 : 1,
      })}
    >
      <View style={{ width: CARD_HEIGHT, height: CARD_HEIGHT, backgroundColor: surfaceSecondary }}>
        {cover ? <Image source={{ uri: cover }} style={{ width: "100%", height: "100%" }} resizeMode="cover" /> : null}
        {isActive && isPlaying ? <PlayingArtworkIndicator size={CARD_HEIGHT} borderRadius={0} /> : null}
      </View>

      <YStack flex={1} px={scale(12)} py={verticalScale(10)} justify="space-between">
        <XStack items="center" gap={scale(6)}>
          <View
            style={{
              width: AVATAR,
              height: AVATAR,
              borderRadius: AVATAR / 2,
              overflow: "hidden",
              backgroundColor: surfaceSecondary,
            }}
          >
            {avatar ? <Image source={{ uri: avatar }} style={{ width: AVATAR, height: AVATAR }} /> : null}
          </View>
          <MyText fontSize={moderateScale(12)} weight="500" color={textMuted} numberOfLines={1} flex={1}>
            {decodeHtmlEntities(release.artist.name)}
          </MyText>
        </XStack>

        <MyText
          fontSize={moderateScale(15)}
          weight="700"
          color={isActive ? accent : onSurface}
          numberOfLines={2}
          style={{ lineHeight: moderateScale(19) }}
        >
          {decodeHtmlEntities(release.name)}
        </MyText>

        <XStack items="center" gap={scale(6)}>
          {isNew ? (
            <View
              style={{
                paddingHorizontal: scale(6),
                paddingVertical: verticalScale(1),
                borderRadius: moderateScale(4),
                backgroundColor: accent,
              }}
            >
              <MyText fontSize={moderateScale(10)} weight="800" color={onAccent}>
                NEW
              </MyText>
            </View>
          ) : null}
          <MyText fontSize={moderateScale(11)} weight="500" color={textMuted} numberOfLines={1} flex={1}>
            {meta}
          </MyText>
        </XStack>
      </YStack>
    </Pressable>
  );
});

/**
 * Home → "New from your artists": the last 60 days of releases by DNA,
 * favourite and just-played artists, as wide cards. Songs play, albums open.
 * Hidden below 3 releases; the skeleton shows only for listeners who had the row before.
 */
export default function NewFromArtistsRow({ bottomGap = 0 }: { bottomGap?: number }) {
  const router = useRouter();
  const query = useNewFromArtists();
  useRefetchStaleOnFocus(query);
  const { data } = query;
  const { playSongFromQueue, togglePlayPause } = usePlayback();
  const releases = useMemo(() => data?.results ?? [], [data]);
  // → tapping a song plays every song of the row, starting there
  const songs = useMemo(
    () => releases.map((release) => release.song).filter((song): song is ArtistSong => Boolean(song)),
    [releases]
  );

  const onOpen = useCallback(
    (release: NewRelease) => {
      if (release.type === "album" || !release.song) {
        router.push({ pathname: "/home/album/[id]", params: { id: release.id } });
        return;
      }
      if (usePlayerStore.getState().activeTrack?.id === release.id) {
        void togglePlayPause();
        return;
      }
      const index = songs.findIndex((song) => song.id === release.id);
      void playSongFromQueue(songs, Math.max(0, index), NEW_FROM_ARTISTS_SOURCE);
    },
    [playSongFromQueue, router, songs, togglePlayPause]
  );

  const showSkeleton = useShowRowSkeleton("newFromArtists", query, releases.length >= MIN_ITEMS);

  if (showSkeleton) return <NewFromArtistsSkeleton bottomGap={bottomGap} />;
  if (releases.length < MIN_ITEMS) return null;

  return (
    <YStack style={{ marginBottom: bottomGap }}>
      <MyText
        fontSize={moderateScale(18)}
        fontWeight="600"
        color={themeColors.dark.onSurface}
        mb={TITLE_GAP}
        px={ROW_SIDE}
      >
        New from your artists
      </MyText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + GAP}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: ROW_SIDE, gap: GAP }}
      >
        {releases.map((release) => (
          <ReleaseCard key={`${release.type}:${release.id}`} release={release} onOpen={onOpen} />
        ))}
      </ScrollView>
    </YStack>
  );
}
