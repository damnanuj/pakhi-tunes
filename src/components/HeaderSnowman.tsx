import { memo } from "react";
import { View } from "react-native";
import MyText from "src/components/MyText";
import { canPlayLottie } from "src/utils/functions/canPlayLottie";
import { moderateScale } from "src/utils/functions/dimensions";

const SNOWMAN_LOTTIE = require("../../assets/lottie/snowman.json");
/** Same size as the header's circular buttons. */
const SNOWMAN_SIZE = moderateScale(44);

/** Decorative dancing snowman; a still one on builds without Lottie. */
function HeaderSnowman() {
  const LottieView = canPlayLottie()
    ? require("lottie-react-native").default
    : null;

  return (
    <View
      style={{
        width: SNOWMAN_SIZE,
        height: SNOWMAN_SIZE,
        alignItems: "center",
        justifyContent: "center",
      }}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {LottieView ? (
        <LottieView
          source={SNOWMAN_LOTTIE}
          autoPlay
          loop
          resizeMode="contain"
          style={{ width: SNOWMAN_SIZE, height: SNOWMAN_SIZE }}
        />
      ) : (
        <MyText fontSize={moderateScale(28)}>⛄</MyText>
      )}
    </View>
  );
}

// → the full player's header re-renders every second while a song plays
export default memo(HeaderSnowman);
