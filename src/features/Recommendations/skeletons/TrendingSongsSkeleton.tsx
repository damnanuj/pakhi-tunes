import { ScrollView, View } from "react-native";
import { XStack, YStack } from "tamagui";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import RankNumber, { rankOffset } from "../components/RankNumber";
import { RANK_LAYOUT, ROW_SIDE } from "../utils/rowLayout";

const LINE_RADIUS = moderateScale(4);

/** "Trending songs" while loading: the real numbers, dimmed, with pulsing covers. */
export function TrendingSongsRowSkeleton({ bottomGap = 0 }: { bottomGap?: number }) {
  const { cover, radius, gap, titleGap } = RANK_LAYOUT;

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
        contentContainerStyle={{ paddingHorizontal: ROW_SIDE, gap }}
      >
        {[1, 2, 3].map((rank) => (
          <View key={rank}>
            <View style={{ position: "absolute", left: 0, top: 0 }}>
              <RankNumber rank={rank} color={themeColors.dark.borderSecondary} />
            </View>
            <View style={{ marginLeft: rankOffset(rank) }}>
              {/* → solid base, so the number doesn't show through the pulsing cover */}
              <View style={{ borderRadius: radius, backgroundColor: themeColors.dark.background }}>
                <SkeletonPlaceholder width={cover} height={cover} borderRadius={radius} />
              </View>
              <SkeletonPlaceholder
                width={cover * 0.8}
                height={moderateScale(13)}
                borderRadius={LINE_RADIUS}
                style={{ marginTop: verticalScale(11) }}
              />
              <SkeletonPlaceholder
                width={cover * 0.55}
                height={moderateScale(11)}
                borderRadius={LINE_RADIUS}
                style={{ marginTop: verticalScale(6) }}
              />
            </View>
          </View>
        ))}
      </ScrollView>
    </YStack>
  );
}
