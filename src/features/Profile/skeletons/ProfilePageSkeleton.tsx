import { XStack, YStack } from "tamagui";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import {
  moderateScale,
  scale,
  SCREEN_WIDTH,
  verticalScale,
} from "src/utils/functions/dimensions";

const SIDE_PADDING = scale(20);
const ROW_WIDTH = SCREEN_WIDTH - SIDE_PADDING * 2;
/** Matches ProfileMenuItem: 44 px icon button + 12 px vertical padding each side. */
const ROW_HEIGHT = moderateScale(44) + verticalScale(24);
const ROW_RADIUS = moderateScale(15);
const AVATAR_SIZE = moderateScale(72);

function RowsSkeleton({ count }: { count: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <SkeletonPlaceholder
          key={index}
          width={ROW_WIDTH}
          height={ROW_HEIGHT}
          borderRadius={ROW_RADIUS}
        />
      ))}
    </>
  );
}

/** Same layout as ProfilePage: profile header, "Your library" rows, menu rows. */
export default function ProfilePageSkeleton() {
  return (
    <YStack px={SIDE_PADDING}>
      <XStack items="center" gap={scale(20)}>
        <SkeletonPlaceholder
          width={AVATAR_SIZE}
          height={AVATAR_SIZE}
          borderRadius={AVATAR_SIZE / 2}
        />
        <YStack flex={1} gap={verticalScale(8)}>
          <SkeletonPlaceholder
            width={scale(140)}
            height={moderateScale(18)}
            borderRadius={moderateScale(4)}
          />
          <SkeletonPlaceholder
            width={scale(190)}
            height={moderateScale(13)}
            borderRadius={moderateScale(4)}
          />
        </YStack>
      </XStack>

      <YStack gap={verticalScale(12)} mt={verticalScale(24)}>
        <SkeletonPlaceholder
          width={scale(90)}
          height={moderateScale(13)}
          borderRadius={moderateScale(4)}
        />
        <RowsSkeleton count={4} />
      </YStack>

      <YStack gap={verticalScale(12)} mt={verticalScale(24)}>
        <RowsSkeleton count={2} />
      </YStack>
    </YStack>
  );
}
