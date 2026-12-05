import Animated, { FadeInDown } from "react-native-reanimated";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";

/** Small uppercase label at the top of a slide. */
export default function SlideLabel({ children }: { children: string }) {
  return (
    <Animated.View entering={FadeInDown.duration(500)}>
      <MyText
        weight="700"
        fontSize={moderateScale(14)}
        color={themeColors.dark.textMuted}
        textAlign="center"
        style={{ letterSpacing: moderateScale(2), textTransform: "uppercase" }}
      >
        {children}
      </MyText>
    </Animated.View>
  );
}
