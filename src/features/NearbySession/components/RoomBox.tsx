import type { ReactNode } from "react";
import { YStack, type YStackProps } from "tamagui";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";

/** The framed box that everything about a room sits in. */
export default function RoomBox({ children, ...rest }: YStackProps & { children: ReactNode }) {
  return (
    <YStack
      gap={verticalScale(12)}
      py={verticalScale(16)}
      px={scale(16)}
      rounded={moderateScale(18)}
      bg={themeColors.dark.surfaceSecondary}
      borderWidth={1}
      borderColor={themeColors.dark.borderSecondary}
      {...rest}
    >
      {children}
    </YStack>
  );
}
