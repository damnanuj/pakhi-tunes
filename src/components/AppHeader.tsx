import { Image } from "react-native";
import { useRouter } from "expo-router";
import { XStack } from "tamagui";
import { Sparkles } from "@tamagui/lucide-icons";
import {
  scale,
  moderateScale,
} from "src/utils/functions/dimensions";
import themeColors from "src/utils/theme/colors";
import MyText from "src/components/MyText";
import CircularButton from "src/components/CircularButton";
import HeaderSnowman from "src/components/HeaderSnowman";
import ScreenHeader from "src/components/ScreenHeader";
import { trackRecapEvent, useRecapAvailability } from "src/features/Recap";

const PAKHI_BIRD_ICON = require("../../assets/images/pakhi-bird-icon.png");
const BRAND_ICON_SIZE = moderateScale(40);

/**
 * Reusable header for tab screens (Home, Search, Library).
 * Shows "Pakhi Tunes" on the left; the recap shortcut (while it is open) and
 * the dancing snowman on the right.
 */
export default function AppHeader() {
  const router = useRouter();
  const { available: recapAvailable, year: recapYear } = useRecapAvailability();

  return (
    <ScreenHeader
      leftContent={
        <XStack items="center" gap={scale(8)}>
          <Image
            source={PAKHI_BIRD_ICON}
            style={{
              width: BRAND_ICON_SIZE,
              height: BRAND_ICON_SIZE,
            }}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
          <MyText
            fontSize={moderateScale(16)}
            weight="600"
            color={themeColors.dark.onSurface}
          >
            Pakhi Tunes
          </MyText>
        </XStack>
      }
      rightContent={
        <XStack gap={scale(10)} items="center">
          {recapAvailable ? (
            <CircularButton
              onPress={() => {
                trackRecapEvent(recapYear, "header_opened");
                router.push("/recap");
              }}
              accessibilityLabel="Your recap"
            >
              <Sparkles
                size={moderateScale(20)}
                color={themeColors.dark.accent}
              />
            </CircularButton>
          ) : null}
          <HeaderSnowman />
        </XStack>
      }
    />
  );
}
