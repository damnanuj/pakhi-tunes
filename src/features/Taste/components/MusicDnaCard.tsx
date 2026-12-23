import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { Dna } from "@tamagui/lucide-icons";
import { LinearGradient } from "expo-linear-gradient";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { useMyTaste } from "../queries/tasteQuery";
import { useIsTasteCompleted } from "../store/tasteStore";

/**
 * Home entry to the taste setup. Gone once the setup is completed
 * (skipping keeps it). Editing later lives in Profile → Your taste.
 */
export default function MusicDnaCard({ bottomGap = 0 }: { bottomGap?: number }) {
  const router = useRouter();
  const isCompleted = useIsTasteCompleted();
  // → keeps the local flag in step with the server (e.g. finished on another device)
  useMyTaste();

  if (isCompleted) return null;

  const { accent, surfaceSecondary, borderSecondary, onSurface, textMuted, onAccent } = themeColors.dark;

  return (
    <Pressable
      onPress={() => router.push("/taste")}
      style={{ paddingHorizontal: scale(20), marginBottom: bottomGap }}
    >
      {({ pressed }) => (
        <View
          style={{
            borderRadius: moderateScale(16),
            overflow: "hidden",
            borderWidth: 1,
            borderColor: `${accent}55`,
            opacity: pressed ? 0.9 : 1,
          }}
        >
          <LinearGradient
            colors={[`${accent}33`, surfaceSecondary, surfaceSecondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <XStack items="center" gap={scale(12)} py={verticalScale(14)} px={scale(14)}>
              <View
                style={{
                  width: moderateScale(44),
                  height: moderateScale(44),
                  borderRadius: moderateScale(22),
                  backgroundColor: accent,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Dna size={moderateScale(22)} color={onAccent} />
              </View>

              <YStack flex={1} gap={verticalScale(2)} style={{ minWidth: 0 }}>
                <MyText fontSize={moderateScale(16)} weight="800" color={onSurface} numberOfLines={1}>
                  Find Your Music DNA
                </MyText>
                <MyText fontSize={moderateScale(12)} weight="500" color={textMuted} numberOfLines={2}>
                  Your languages, artists and vibe, in 4 taps.
                </MyText>
              </YStack>

              <View
                style={{
                  paddingHorizontal: scale(12),
                  paddingVertical: verticalScale(6),
                  borderRadius: moderateScale(14),
                  backgroundColor: accent,
                  borderColor: borderSecondary,
                }}
              >
                <MyText fontSize={moderateScale(12)} weight="800" color={onAccent}>
                  Start
                </MyText>
              </View>
            </XStack>
          </LinearGradient>
        </View>
      )}
    </Pressable>
  );
}
