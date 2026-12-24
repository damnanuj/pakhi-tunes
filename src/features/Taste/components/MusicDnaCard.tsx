import { Image, Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Plus } from "@tamagui/lucide-icons";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { getTopArtistsHomeQueryOptions } from "src/features/Home/queries/homeCatalogQuery";
import { useMyTaste } from "../queries/tasteQuery";
import { useHomeLanguages, useIsTasteCompleted } from "../store/tasteStore";

const FACE = moderateScale(32);
// → each face slides this far under the previous one
const OVERLAP = moderateScale(10);
const FACE_COUNT = 5;
const RING = 2;
const RINGED = FACE + RING * 2;
const BUTTON = moderateScale(36);

/**
 * Home entry to the taste setup: a pile of real artist faces (the same top
 * artists as the Top Artists row, so no extra request), "Let's find your Music DNA",
 * a short line and a round yellow arrow button.
 * Gone once the setup is completed (skipping keeps it). Editing later lives in
 * Profile → Your taste.
 */
export default function MusicDnaCard({ bottomGap = 0 }: { bottomGap?: number }) {
  const router = useRouter();
  const isCompleted = useIsTasteCompleted();
  const languages = useHomeLanguages();
  // → keeps the local flag in step with the server (e.g. finished on another device)
  useMyTaste();
  const { data } = useQuery({ ...getTopArtistsHomeQueryOptions(languages), enabled: !isCompleted });

  if (isCompleted) return null;

  const { accent, onAccent, surface, surfaceSecondary, onSurface, textMuted } = themeColors.dark;
  const artists = (data?.data?.results ?? []).filter((artist) => artist.image).slice(0, FACE_COUNT);
  // → placeholders keep the pile's shape while the faces load
  const faces: (string | null)[] = artists.length
    ? artists.map((artist) => artist.image)
    : Array(FACE_COUNT).fill(null);

  // → a ring in the card colour separates the overlapping circles
  const ringStyle = (index: number) => ({
    width: RINGED,
    height: RINGED,
    borderRadius: RINGED / 2,
    marginLeft: index === 0 ? 0 : -OVERLAP,
    backgroundColor: surface,
    padding: RING,
    zIndex: FACE_COUNT + 1 - index,
  });

  return (
    <Pressable
      onPress={() => router.push("/taste")}
      accessibilityRole="button"
      accessibilityLabel="Let's find your Music DNA. A few quick steps."
      style={{ paddingHorizontal: scale(20), marginBottom: bottomGap }}
    >
      {({ pressed }) => (
        <YStack
          px={scale(16)}
          py={verticalScale(12)}
          style={{ borderRadius: moderateScale(18), backgroundColor: surface, opacity: pressed ? 0.88 : 1 }}
        >
          <XStack items="center">
            {faces.map((uri, index) => (
              <View key={index} style={ringStyle(index)}>
                <View
                  style={{
                    width: FACE,
                    height: FACE,
                    borderRadius: FACE / 2,
                    overflow: "hidden",
                    backgroundColor: surfaceSecondary,
                  }}
                >
                  {uri ? <Image source={{ uri }} style={{ width: FACE, height: FACE }} resizeMode="cover" /> : null}
                </View>
              </View>
            ))}
            {/* → "…and you pick the rest" */}
            <View style={ringStyle(faces.length)}>
              <View
                style={{
                  width: FACE,
                  height: FACE,
                  borderRadius: FACE / 2,
                  backgroundColor: accent,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Plus size={moderateScale(16)} color={onAccent} />
              </View>
            </View>
          </XStack>

          <XStack items="center" gap={scale(12)} mt={verticalScale(10)}>
            <YStack flex={1} gap={verticalScale(2)} style={{ minWidth: 0 }}>
              <MyText fontSize={moderateScale(16)} weight="800" color={onSurface} numberOfLines={1}>
                Let's find your{" "}
                <MyText fontSize={moderateScale(16)} weight="800" color={accent}>
                  Music DNA
                </MyText>
              </MyText>
              <MyText fontSize={moderateScale(11)} weight="500" color={textMuted} numberOfLines={1}>
                A few quick steps to build your Music DNA
              </MyText>
            </YStack>
            <View
              style={{
                width: BUTTON,
                height: BUTTON,
                borderRadius: BUTTON / 2,
                backgroundColor: accent,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ArrowRight size={moderateScale(18)} color={onAccent} />
            </View>
          </XStack>
        </YStack>
      )}
    </Pressable>
  );
}
