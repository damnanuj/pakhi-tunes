import { ScrollView, View } from "react-native";
import { XStack, YStack } from "tamagui";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { BECAUSE_LAYOUT, RELEASE_LAYOUT, ROW_SIDE } from "../utils/rowLayout";

const LINE_RADIUS = moderateScale(4);

/** "Because you listened to X" while loading: the banner and the rail of small covers. */
export function BecauseYouListenedSkeleton({ bottomGap = 0 }: { bottomGap?: number }) {
  const { bannerRadius, bannerPadding, seedCover, playSize, card, cardRadius, gap, railTop } = BECAUSE_LAYOUT;

  return (
    <YStack style={{ marginBottom: bottomGap }}>
      <XStack
        items="center"
        gap={scale(14)}
        p={bannerPadding}
        style={{
          marginHorizontal: ROW_SIDE,
          borderRadius: bannerRadius,
          backgroundColor: themeColors.dark.surfaceSecondary,
        }}
      >
        <SkeletonPlaceholder width={seedCover} height={seedCover} borderRadius={moderateScale(10)} />
        <YStack flex={1} gap={verticalScale(6)}>
          <SkeletonPlaceholder width={scale(110)} height={moderateScale(10)} borderRadius={LINE_RADIUS} />
          <SkeletonPlaceholder width={scale(140)} height={moderateScale(16)} borderRadius={LINE_RADIUS} />
          <SkeletonPlaceholder width={scale(90)} height={moderateScale(11)} borderRadius={LINE_RADIUS} />
        </YStack>
        <SkeletonPlaceholder width={playSize} height={playSize} borderRadius={playSize / 2} />
      </XStack>
      <ScrollView
        horizontal
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        style={{ marginTop: railTop }}
        contentContainerStyle={{ paddingHorizontal: ROW_SIDE, gap }}
      >
        {Array.from({ length: 4 }, (_, i) => (
          <View key={i} style={{ width: card }}>
            <SkeletonPlaceholder width={card} height={card} borderRadius={cardRadius} />
            <SkeletonPlaceholder
              width={card * 0.85}
              height={moderateScale(12)}
              borderRadius={LINE_RADIUS}
              style={{ marginTop: verticalScale(9) }}
            />
            <SkeletonPlaceholder
              width={card * 0.6}
              height={moderateScale(10)}
              borderRadius={LINE_RADIUS}
              style={{ marginTop: verticalScale(5) }}
            />
          </View>
        ))}
      </ScrollView>
    </YStack>
  );
}

/** "New from your artists" while loading: the title and the wide cards. */
export function NewFromArtistsSkeleton({ bottomGap = 0 }: { bottomGap?: number }) {
  const { width, height, gap, radius, avatar, titleGap } = RELEASE_LAYOUT;

  return (
    <YStack style={{ marginBottom: bottomGap }}>
      <SkeletonPlaceholder
        width={scale(180)}
        height={moderateScale(18)}
        borderRadius={LINE_RADIUS}
        style={{ marginLeft: ROW_SIDE, marginBottom: titleGap }}
      />
      <ScrollView
        horizontal
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: ROW_SIDE, gap }}
      >
        {Array.from({ length: 2 }, (_, i) => (
          <View
            key={i}
            style={{
              width,
              height,
              borderRadius: radius,
              overflow: "hidden",
              flexDirection: "row",
              backgroundColor: themeColors.dark.surfaceSecondary,
            }}
          >
            <SkeletonPlaceholder width={height} height={height} />
            <YStack flex={1} px={scale(12)} py={verticalScale(10)} justify="space-between">
              <XStack items="center" gap={scale(6)}>
                <SkeletonPlaceholder width={avatar} height={avatar} borderRadius={avatar / 2} />
                <SkeletonPlaceholder width={scale(80)} height={moderateScale(11)} borderRadius={LINE_RADIUS} />
              </XStack>
              <SkeletonPlaceholder width={scale(120)} height={moderateScale(15)} borderRadius={LINE_RADIUS} />
              <SkeletonPlaceholder width={scale(90)} height={moderateScale(11)} borderRadius={LINE_RADIUS} />
            </YStack>
          </View>
        ))}
      </ScrollView>
    </YStack>
  );
}
