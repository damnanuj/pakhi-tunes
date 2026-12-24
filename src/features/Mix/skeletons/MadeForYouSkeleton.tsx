import { ScrollView, View } from "react-native";
import { YStack } from "tamagui";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { MIX_CARD_GAP, MIX_CARD_RADIUS, MIX_CARD_WIDTH } from "../components/MixCardArt";

const LINE_RADIUS = moderateScale(4);

/** "Made for you" while loading: the title and the three mix cards. */
export default function MadeForYouSkeleton({ bottomGap = 0 }: { bottomGap?: number }) {
  return (
    <YStack style={{ marginBottom: bottomGap }}>
      <SkeletonPlaceholder
        width={scale(120)}
        height={moderateScale(18)}
        borderRadius={LINE_RADIUS}
        style={{ marginLeft: scale(20), marginBottom: verticalScale(16) }}
      />
      <ScrollView
        horizontal
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: scale(20), gap: MIX_CARD_GAP }}
      >
        {Array.from({ length: 3 }, (_, i) => (
          <View key={i} style={{ width: MIX_CARD_WIDTH }}>
            <SkeletonPlaceholder width={MIX_CARD_WIDTH} height={MIX_CARD_WIDTH} borderRadius={MIX_CARD_RADIUS} />
            <SkeletonPlaceholder
              width={MIX_CARD_WIDTH * 0.6}
              height={moderateScale(14)}
              borderRadius={LINE_RADIUS}
              style={{ marginTop: verticalScale(10) }}
            />
            <SkeletonPlaceholder
              width={MIX_CARD_WIDTH * 0.85}
              height={moderateScale(12)}
              borderRadius={LINE_RADIUS}
              style={{ marginTop: verticalScale(5) }}
            />
          </View>
        ))}
      </ScrollView>
    </YStack>
  );
}
