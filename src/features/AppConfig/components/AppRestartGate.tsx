import type { ReactNode } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { moderateScale, verticalScale } from "src/utils/functions/dimensions";
import themeColors from "src/utils/theme/colors";
import { useAppRestartStore } from "../store/appRestartStore";

/**
 * Wraps the whole app (see index.js) and takes it off the screen before a
 * restart. Sits above every provider, so it only uses plain React Native views.
 */
export default function AppRestartGate({ children }: { children: ReactNode }) {
  const phase = useAppRestartStore((s) => s.phase);

  if (phase === "closed") return null;
  if (phase === "closing") {
    return (
      <View style={styles.screen}>
        <ActivityIndicator size="large" color={themeColors.dark.accent} />
        <Text style={styles.text}>Restarting…</Text>
      </View>
    );
  }
  return <>{children}</>;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: verticalScale(12),
    backgroundColor: themeColors.dark.background,
  },
  text: {
    fontSize: moderateScale(14),
    fontFamily: "MPlusRounded500",
    color: themeColors.dark.onSurface,
  },
});
