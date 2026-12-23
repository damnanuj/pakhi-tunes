import { useCallback, useMemo } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { Pause, Play } from "@tamagui/lucide-icons";
import { YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { decodeHtmlEntities } from "src/utils/functions/decodeHtmlEntities";
import { usePlayback } from "src/features/Player/context/PlayerContext";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { sourcesMatch } from "src/features/Player/utils/queueHelpers";
import { useMixes } from "../queries/mixQuery";
import { mixSource } from "../services/mix.service";
import type { Mix } from "../types/mix.types";
import MixCardArt from "./MixCardArt";

const CARD_WIDTH = scale(150);
const PLAY_SIZE = moderateScale(38);

function MixCard({ mix }: { mix: Mix }) {
  const router = useRouter();
  const { playSongFromQueue, togglePlayPause } = usePlayback();
  const source = useMemo(() => mixSource(mix), [mix]);
  const isThisQueue = usePlayerStore((s) => sourcesMatch(s.queueSource, source));
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const showPause = isThisQueue && isPlaying;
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
      style={({ pressed }) => ({ width: CARD_WIDTH, opacity: pressed ? 0.9 : 1 })}
    >
      <View>
        <MixCardArt mixKey={mix.key} songs={mix.songs} size={CARD_WIDTH} />
        <Pressable
          onPress={onPlay}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={showPause ? `Pause ${mix.title}` : `Play ${mix.title}`}
          style={({ pressed }) => ({
            position: "absolute",
            right: scale(8),
            bottom: scale(8),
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
            size={moderateScale(16)}
            color={onAccent}
            fill={onAccent}
            style={showPause ? undefined : { marginLeft: moderateScale(2) }}
          />
        </Pressable>
      </View>

      <MyText
        fontSize={moderateScale(14)}
        weight="700"
        color={onSurface}
        numberOfLines={1}
        mt={verticalScale(8)}
      >
        {mix.title}
      </MyText>
      <MyText
        fontSize={moderateScale(12)}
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
 * Hidden until a song was listened to for 30s (the server says isLocked).
 */
export default function MadeForYouRow({ bottomGap = 0 }: { bottomGap?: number }) {
  const { data } = useMixes();
  const mixes = data?.isLocked ? [] : (data?.mixes ?? []);

  if (!mixes.length) return null;

  return (
    <YStack style={{ marginBottom: bottomGap }}>
      <MyText
        fontSize={moderateScale(18)}
        fontWeight="600"
        color={themeColors.dark.onSurface}
        mb={verticalScale(16)}
        px={scale(20)}
      >
        Made for you
      </MyText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: scale(20), gap: scale(14) }}
      >
        {mixes.map((mix) => (
          <MixCard key={mix.key} mix={mix} />
        ))}
      </ScrollView>
    </YStack>
  );
}
