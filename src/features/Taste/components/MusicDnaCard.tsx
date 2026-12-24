import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "@tamagui/lucide-icons";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { getTopArtistsHomeQueryOptions } from "src/features/Home/queries/homeCatalogQuery";
import { useMyTaste } from "../queries/tasteQuery";
import MusicDnaSkeleton from "../skeletons/MusicDnaSkeleton";
import { useHomeLanguages, useIsTasteCompleted, useTasteListener } from "../store/tasteStore";
import DnaFacePile, { DNA_FACE_COUNT } from "./DnaFacePile";

const BUTTON = moderateScale(36);

/**
 * Home entry to the taste setup: a pile of real artist faces (the same top
 * artists as the Top Artists row, so no extra request), "Let's find your Music DNA",
 * a short line and a round yellow arrow button.
 * Gone once the setup is completed (skipping keeps it). Editing later lives in
 * Profile → Your taste.
 *
 * Someone who finished the setup never sees it, not even while loading:
 * - done → nothing · not done → the card, its faces pulse until they load
 * - not known yet → a new guest gets the skeleton (guests can't have finished it
 *   elsewhere); a signed-in listener gets nothing until the server answers
 */
export default function MusicDnaCard({ bottomGap = 0 }: { bottomGap?: number }) {
  const router = useRouter();
  const isGuest = useTasteListener() === "guest";
  const languages = useHomeLanguages();
  // → keeps the local flag in step with the server (e.g. finished on another device)
  const taste = useMyTaste();
  const savedCompleted = useIsTasteCompleted();
  const isCompleted = taste.data?.isCompleted ?? savedCompleted;
  const { data, isPending } = useQuery({
    ...getTopArtistsHomeQueryOptions(languages),
    enabled: isCompleted === false || (isCompleted === undefined && isGuest),
  });

  if (isCompleted) return null;
  if (isCompleted === undefined) {
    if (!isGuest) return null;
    if (taste.isPending && taste.fetchStatus !== "paused") return <MusicDnaSkeleton bottomGap={bottomGap} />;
  }

  const { accent, onAccent, surface, onSurface, textMuted } = themeColors.dark;
  const faces = (data?.data?.results ?? [])
    .map((artist) => artist.image)
    .filter(Boolean)
    .slice(0, DNA_FACE_COUNT);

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
          <DnaFacePile images={faces} loading={isPending} />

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
