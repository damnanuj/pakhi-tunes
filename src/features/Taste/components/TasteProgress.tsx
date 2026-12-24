import { View } from "react-native";
import { XStack } from "tamagui";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";

type Props = { step: number; total: number };

/** → 4 small bars, filled up to the current step */
export default function TasteProgress({ step, total }: Props) {
  return (
    <XStack gap={scale(6)} px={scale(20)} py={verticalScale(8)}>
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={{
            flex: 1,
            height: moderateScale(4),
            borderRadius: moderateScale(2),
            backgroundColor:
              index <= step ? themeColors.dark.accent : themeColors.dark.borderSecondary,
          }}
        />
      ))}
    </XStack>
  );
}
