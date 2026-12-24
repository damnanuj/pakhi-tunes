import React from "react";
import { XStack } from "tamagui";
import { ArrowLeft, ChevronDown, Settings } from "@tamagui/lucide-icons";
import { useRouter } from "expo-router";
import {
  scale,
  moderateScale,
  verticalScale,
} from "src/utils/functions/dimensions";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import CircularButton from "./CircularButton";
import HeaderSnowman from "./HeaderSnowman";

export interface ScreenHeaderProps {
  /** Content for the left slot - icon, text, image, or any component */
  leftContent?: React.ReactNode;
  /** Content for the right slot - icon(s), buttons, or any component. Sits just left of the snowman. */
  rightContent?: React.ReactNode;
  /** Shorthand: renders as text in the left section when provided (ignored if leftContent is set) */
  title?: string;
  /** Shrink a long title a little before cutting it off. Default: false */
  shrinkTitle?: boolean;
  /** Convenience: show back button on left when no leftContent. Default: false */
  showBack?: boolean;
  /** Back button icon when showBack is true. Use "down" for sheets that dismiss downward. */
  backIcon?: "arrow" | "down";
  /** Convenience: show settings icon on right when no rightContent. Default: false */
  showSettings?: boolean;
  /** Custom back press handler. Falls back to router.back() if not provided */
  onBackPress?: () => void;
  /** Custom settings press handler */
  onSettingsPress?: () => void;
}

/**
 * Unified header with left and right slots.
 * Pass any content (icons, text, images, components) to each slot.
 * Use title/showBack/showSettings for common patterns.
 * The dancing snowman is always the last item on the right.
 */
export default function ScreenHeader({
  leftContent,
  rightContent,
  title,
  shrinkTitle = false,
  showBack = false,
  backIcon = "arrow",
  showSettings = false,
  onBackPress,
  onSettingsPress,
}: ScreenHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  const handleSettings = () => {
    if (onSettingsPress) {
      onSettingsPress();
    }
  };

  const renderLeft = () => {
    if (leftContent != null) return leftContent;
    const backButton = showBack ? (
      <XStack shrink={0}>
        <CircularButton onPress={handleBack}>
          {backIcon === "down" ? (
            <ChevronDown
              size={moderateScale(20)}
              color={themeColors.dark.onSurface}
            />
          ) : (
            <ArrowLeft
              size={moderateScale(20)}
              color={themeColors.dark.onSurface}
            />
          )}
        </CircularButton>
      </XStack>
    ) : null;
    const titleText = title ? (
      <MyText
        flex={1}
        fontSize={moderateScale(18)}
        weight="700"
        color={themeColors.dark.onSurface}
        numberOfLines={1}
        ellipsizeMode="tail"
        adjustsFontSizeToFit={shrinkTitle}
        minimumFontScale={0.75}
      >
        {title}
      </MyText>
    ) : null;
    if (backButton || titleText) {
      return (
        <XStack flex={1} items="center" gap={scale(15)} minW={0}>
          {backButton}
          {titleText}
        </XStack>
      );
    }
    return null;
  };

  const renderRight = () => {
    if (rightContent != null) return rightContent;
    if (showSettings) {
      return (
        <CircularButton onPress={handleSettings}>
          <Settings
            size={moderateScale(20)}
            color={themeColors.dark.onSurface}
          />
        </CircularButton>
      );
    }
    return null;
  };

  const rightSlot = renderRight();

  return (
    <XStack
      px={scale(20)}
      py={verticalScale(20)}
      justify="space-between"
      items="center"
      gap={scale(12)}
    >
      <XStack flex={1} items="center" justify="flex-start" minW={0}>
        {renderLeft()}
      </XStack>
      <XStack shrink={0} items="center" justify="flex-end" gap={scale(10)}>
        {rightSlot}
        <HeaderSnowman />
      </XStack>
    </XStack>
  );
}
