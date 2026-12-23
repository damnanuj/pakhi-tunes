import { ScrollView } from "react-native";
import { XStack } from "tamagui";
import MyText from "src/components/MyText";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { useTasteLanguages } from "../../queries/tasteQuery";
import { useTasteStore } from "../../store/tasteStore";
import TasteChip from "../TasteChip";

export default function LanguageStep({ bottomPadding }: { bottomPadding: number }) {
  const { data: languages, isLoading } = useTasteLanguages();
  const selected = useTasteStore((s) => s.draft.languages);
  const toggleLanguage = useTasteStore((s) => s.toggleLanguage);

  const nameOf = (slug: string) => languages?.find((l) => l.slug === slug)?.name ?? slug;

  return (
    <ScrollView
      contentContainerStyle={{ paddingHorizontal: scale(20), paddingBottom: bottomPadding }}
      showsVerticalScrollIndicator={false}
    >
      <XStack flexWrap="wrap" gap={scale(10)}>
        {isLoading
          ? Array.from({ length: 10 }, (_, i) => (
              <SkeletonPlaceholder key={i} width={scale(92)} height={verticalScale(40)} borderRadius={22} />
            ))
          : languages?.map((language) => (
              <TasteChip
                key={language.slug}
                label={language.name}
                selected={selected.includes(language.slug)}
                onPress={() => toggleLanguage(language.slug)}
              />
            ))}
      </XStack>

      {/* → order matters: the first language leads the recommendations */}
      {selected.length > 1 ? (
        <MyText mt={verticalScale(20)} fontSize={moderateScale(13)} color={themeColors.dark.textMuted}>
          Mostly {nameOf(selected[0])}, with a mix of {selected.slice(1).map(nameOf).join(", ")}
        </MyText>
      ) : null}
    </ScrollView>
  );
}
