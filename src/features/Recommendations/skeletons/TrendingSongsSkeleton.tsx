import { ScrollView, View } from "react-native";
import { XStack, YStack } from "tamagui";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale } from "src/utils/functions/dimensions";
import RankNumber, { rankOffset } from "../components/RankNumber";
import { PODIUM_LAYOUT, rankLayout, ROW_SIDE } from "../utils/rowLayout";

const LINE_RADIUS = moderateScale(4);
const COLUMNS = [[1], [2, 3], [4, 5]];

/** "Trending songs" while loading: the real numbers, dimmed, behind pulsing covers. */
export function TrendingSongsRowSkeleton({ bottomGap = 0 }: { bottomGap?: number }) {
  const { rowGap, columnGap, titleGap } = PODIUM_LAYOUT;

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
        contentContainerStyle={{ paddingHorizontal: ROW_SIDE, gap: columnGap }}
      >
        {COLUMNS.map((ranks) => (
          <View key={ranks[0]} style={{ gap: rowGap }}>
            {ranks.map((rank) => {
              const isLarge = rank === 1;
              const { cover, radius } = rankLayout(isLarge);
              return (
                <View key={rank}>
                  <View style={{ position: "absolute", left: 0, top: 0 }}>
                    <RankNumber rank={rank} isLarge={isLarge} color={themeColors.dark.borderSecondary} />
                  </View>
                  {/* → solid base, so the number doesn't show through the pulsing cover */}
                  <View
                    style={{
                      marginLeft: rankOffset(rank, isLarge),
                      width: cover,
                      borderRadius: radius,
                      backgroundColor: themeColors.dark.background,
                    }}
                  >
                    <SkeletonPlaceholder width={cover} height={cover} borderRadius={radius} />
                  </View>
                </View>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </YStack>
  );
}
