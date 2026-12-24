import { ScrollView, View } from "react-native";
import { XStack, YStack } from "tamagui";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import { moderateScale, scale } from "src/utils/functions/dimensions";
import { PODIUM_LAYOUT, ROW_SIDE } from "../utils/rowLayout";

const LINE_RADIUS = moderateScale(4);

/** "Trending songs" while loading: one podium, with the next one peeking in. */
export function TrendingSongsRowSkeleton({ bottomGap = 0 }: { bottomGap?: number }) {
  const { big, small, gap, blockGap, bigRadius, smallRadius, titleGap } = PODIUM_LAYOUT;

  return (
    <YStack style={{ marginBottom: bottomGap }}>
      <XStack justify="space-between" items="center" mb={titleGap} px={ROW_SIDE}>
        <SkeletonPlaceholder width={scale(130)} height={moderateScale(18)} borderRadius={LINE_RADIUS} />
        <SkeletonPlaceholder width={scale(52)} height={moderateScale(14)} borderRadius={LINE_RADIUS} />
      </XStack>
      <ScrollView
        horizontal
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: ROW_SIDE, gap: blockGap }}
      >
        <View style={{ flexDirection: "row", gap }}>
          <SkeletonPlaceholder width={big} height={big} borderRadius={bigRadius} />
          <View style={{ width: small * 2 + gap, flexDirection: "row", flexWrap: "wrap", gap }}>
            {[2, 3, 4, 5].map((rank) => (
              <SkeletonPlaceholder key={rank} width={small} height={small} borderRadius={smallRadius} />
            ))}
          </View>
        </View>
        <SkeletonPlaceholder width={big} height={big} borderRadius={bigRadius} />
      </ScrollView>
    </YStack>
  );
}
