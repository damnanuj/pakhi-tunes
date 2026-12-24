import { useCallback, useMemo } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { Pause, Play } from "@tamagui/lucide-icons";
import { YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, verticalScale } from "src/utils/functions/dimensions";
import { decodeHtmlEntities } from "src/utils/functions/decodeHtmlEntities";
import { usePlayback } from "src/features/Player/context/PlayerContext";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { sourcesMatch } from "src/features/Player/utils/queueHelpers";
import { useMixes } from "../queries/mixQuery";
import { mixSource } from "../services/mix.service";
import type { Mix } from "../types/mix.types";
import { useShowRowSkeleton } from "src/features/Home/store/homeRowsStore";
import { useRefetchStaleOnFocus } from "src/features/Recommendations/hooks/useRefetchStaleOnFocus";
import MadeForYouSkeleton from "../skeletons/MadeForYouSkeleton";
import MixCardArt, { MIX_CARD_COUNT, MIX_CARD_GAP, MIX_CARD_WIDTH, MIX_ROW_SIDE } from "./MixCardArt";

const PLAY_SIZE = moderateScale(30);
const PLAY_INSET = moderateScale(6);

function MixCard({ mix }: { mix: Mix }) {
  const router = useRouter();
  const { playSongFromQueue, togglePlayPause } = usePlayback();
  const source = useMemo(() => mixSource(mix), [mix]);
  const isThisQueue = usePlayerStore((s) => sourcesMatch(s.queueSource, source));
  // → only the playing mix redraws on play / pause
  const showPause = usePlayerStore((s) => s.isPlaying && sourcesMatch(s.queueSource, source));
  const Icon = showPause ? Pause : Play;
  const { accent, onAccent, onSurface, textMuted } = themeColors.dark;

  const onPlay = useCallback(() => {
    if (isThisQueue) {
      void togglePlayPause();
      return;
    }
    void playSongFromQueue(mix.songs, 0, source);
  }, [isThisQueue, mix.songs, playSongFromQueue, source, togglePlayPause]);

  return (
    <Pressable
      onPress={() => router.push(`/home/mix/${mix.key}` as never)}
      style={({ pressed }) => ({ width: MIX_CARD_WIDTH, opacity: pressed ? 0.9 : 1 })}
    >
      <View>
        <MixCardArt mixKey={mix.key} songs={mix.songs} size={MIX_CARD_WIDTH} />
        <Pressable
          onPress={onPlay}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={showPause ? `Pause ${mix.title}` : `Play ${mix.title}`}
          style={({ pressed }) => ({
            position: "absolute",
            right: PLAY_INSET,
            top: PLAY_INSET,
            width: PLAY_SIZE,
            height: PLAY_SIZE,
            borderRadius: PLAY_SIZE / 2,
            backgroundColor: accent,
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Icon
            size={moderateScale(13)}
            color={onAccent}
            fill={onAccent}
            style={showPause ? undefined : { marginLeft: moderateScale(2) }}
          />
        </Pressable>
      </View>

      <MyText
        fontSize={moderateScale(13)}
        weight="700"
        color={onSurface}
        numberOfLines={1}
        mt={verticalScale(8)}
      >
        {mix.title}
      </MyText>
      <MyText
        fontSize={moderateScale(11)}
        weight="500"
        color={textMuted}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {decodeHtmlEntities(mix.subtitle)}
      </MyText>
    </Pressable>
  );
}

/**
 * Home → "Made for you": the listener's 3 Daily Mixes.
 * Hidden until a song was listened to for 30s (the server says isLocked);
 * the skeleton shows only for listeners who had mixes before.
 */
export default function MadeForYouRow({ bottomGap = 0 }: { bottomGap?: number }) {
  const query = useMixes();
  const { data, isStale, isFetching, refetch } = query;
  // → while a mix is the queue it must stay that mix, so nothing refreshes by itself
  const isMixQueue = usePlayerStore((s) => s.queueSource?.type === "mix");
  useRefetchStaleOnFocus({ isStale: isStale && !isMixQueue, isFetching, refetch });
  const mixes = data?.isLocked ? [] : (data?.mixes ?? []);

  const showSkeleton = useShowRowSkeleton("mixes", query, mixes.length > 0);

  if (showSkeleton) return <MadeForYouSkeleton bottomGap={bottomGap} />;
  if (!mixes.length) return null;

  return (
    <YStack style={{ marginBottom: bottomGap }}>
      <MyText
        fontSize={moderateScale(18)}
        fontWeight="600"
        color={themeColors.dark.onSurface}
        mb={verticalScale(16)}
        px={MIX_ROW_SIDE}
      >
        Made for you
      </MyText>
      <View style={{ flexDirection: "row", paddingHorizontal: MIX_ROW_SIDE, gap: MIX_CARD_GAP }}>
        {mixes.slice(0, MIX_CARD_COUNT).map((mix) => (
          <MixCard key={mix.key} mix={mix} />
        ))}
      </View>
    </YStack>
  );
}
