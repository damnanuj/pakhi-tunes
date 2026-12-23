import { useCallback, useMemo } from "react";
import { Pressable, View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { Pause, Play } from "@tamagui/lucide-icons";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { decodeHtmlEntities } from "src/utils/functions/decodeHtmlEntities";
import { usePlayback } from "src/features/Player/context/PlayerContext";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { sourcesMatch } from "src/features/Player/utils/queueHelpers";
import { useDailyMix } from "../queries/mixQuery";
import { dailyMixSource } from "../services/mix.service";
import MixCollage from "./MixCollage";

const COLLAGE_SIZE = moderateScale(76);
const PLAY_SIZE = moderateScale(44);

function SectionTitle() {
  return (
    <MyText
      fontSize={moderateScale(18)}
      fontWeight="600"
      color={themeColors.dark.onSurface}
      mb={verticalScale(16)}
    >
      Made for you
    </MyText>
  );
}

/**
 * Home → today's Daily Mix. Tap the card to open it, the round button to play.
 * Hidden when there is no mix (server not ready, offline with nothing cached).
 */
export default function DailyMixCard({ bottomGap = 0 }: { bottomGap?: number }) {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const { data: mix, isLoading } = useDailyMix();
  const { playSongFromQueue, togglePlayPause } = usePlayback();
  const source = useMemo(() => (mix ? dailyMixSource(mix) : null), [mix]);
  const isThisQueue = usePlayerStore((s) => (source ? sourcesMatch(s.queueSource, source) : false));
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const showPause = isThisQueue && isPlaying;

  const onPlay = useCallback(() => {
    if (!mix?.songs.length || !source) return;
    if (isThisQueue) {
      void togglePlayPause();
      return;
    }
    void playSongFromQueue(mix.songs, 0, source);
  }, [isThisQueue, mix, playSongFromQueue, source, togglePlayPause]);

  const { surfaceSecondary, borderSecondary, onSurface, textMuted, accent, onAccent } = themeColors.dark;

  if (isLoading) {
    return (
      <YStack px={scale(20)} style={{ marginBottom: bottomGap }}>
        <SectionTitle />
        <SkeletonPlaceholder
          width={screenWidth - scale(40)}
          height={COLLAGE_SIZE + verticalScale(24)}
          borderRadius={moderateScale(16)}
        />
      </YStack>
    );
  }

  if (!mix?.songs.length) return null;

  const Icon = showPause ? Pause : Play;

  return (
    <YStack px={scale(20)} style={{ marginBottom: bottomGap }}>
      <SectionTitle />
      <Pressable onPress={() => router.push("/home/daily-mix" as never)}>
        {({ pressed }) => (
          <XStack
            items="center"
            gap={scale(12)}
            p={scale(12)}
            style={{
              borderRadius: moderateScale(16),
              backgroundColor: surfaceSecondary,
              borderWidth: 1,
              borderColor: borderSecondary,
              opacity: pressed ? 0.9 : 1,
            }}
          >
            <MixCollage songs={mix.songs} size={COLLAGE_SIZE} />

            <YStack flex={1} gap={verticalScale(2)} style={{ minWidth: 0 }}>
              <MyText fontSize={moderateScale(16)} weight="800" color={onSurface} numberOfLines={1}>
                {mix.title}
              </MyText>
              <MyText fontSize={moderateScale(12)} weight="500" color={textMuted} numberOfLines={2}>
                {decodeHtmlEntities(mix.subtitle)}
              </MyText>
              <MyText fontSize={moderateScale(11)} weight="600" color={accent} numberOfLines={1}>
                {mix.songs.length} songs · Fresh every morning
              </MyText>
            </YStack>

            <Pressable
              onPress={onPlay}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={showPause ? "Pause Daily Mix" : "Play Daily Mix"}
            >
              {({ pressed: playPressed }) => (
                <View
                  style={{
                    width: PLAY_SIZE,
                    height: PLAY_SIZE,
                    borderRadius: PLAY_SIZE / 2,
                    backgroundColor: accent,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: playPressed ? 0.85 : 1,
                  }}
                >
                  <Icon
                    size={moderateScale(18)}
                    color={onAccent}
                    fill={onAccent}
                    style={showPause ? undefined : { marginLeft: moderateScale(2) }}
                  />
                </View>
              )}
            </Pressable>
          </XStack>
        )}
      </Pressable>
    </YStack>
  );
}
