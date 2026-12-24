import { View } from "react-native";
import { XStack, YStack } from "tamagui";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import DnaFacePile from "../components/DnaFacePile";

const BUTTON = moderateScale(36);
const LINE_RADIUS = moderateScale(4);
// → the card is `surface`, the default skeleton colour: use a lighter one inside it
const onCard = { backgroundColor: themeColors.dark.borderSecondary };

/** The Music DNA card while we don't know yet whether a new guest did the setup. */
export default function MusicDnaSkeleton({ bottomGap = 0 }: { bottomGap?: number }) {
  return (
    <View style={{ paddingHorizontal: scale(20), marginBottom: bottomGap }}>
      <YStack
        px={scale(16)}
        py={verticalScale(12)}
        style={{ borderRadius: moderateScale(18), backgroundColor: themeColors.dark.surface }}
      >
        <DnaFacePile images={[]} loading />
        <XStack items="center" gap={scale(12)} mt={verticalScale(10)}>
          <YStack flex={1} gap={verticalScale(6)}>
            <SkeletonPlaceholder width={scale(170)} height={moderateScale(16)} borderRadius={LINE_RADIUS} style={onCard} />
            <SkeletonPlaceholder width={scale(210)} height={moderateScale(11)} borderRadius={LINE_RADIUS} style={onCard} />
          </YStack>
          <SkeletonPlaceholder width={BUTTON} height={BUTTON} borderRadius={BUTTON / 2} style={onCard} />
        </XStack>
      </YStack>
    </View>
  );
}
