import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";

function Centered({ children }: { children: ReactNode }) {
  return <View style={styles.centered}>{children}</View>;
}

function Title({ size, children }: { size: number; children: ReactNode }) {
  return (
    <MyText
      weight="900"
      fontSize={moderateScale(size)}
      color={themeColors.dark.onSurface}
      textAlign="center"
    >
      {children}
    </MyText>
  );
}

function Subtitle({ weight, children }: { weight: string; children: ReactNode }) {
  return (
    <MyText
      weight={weight}
      fontSize={moderateScale(15)}
      color={themeColors.dark.textMuted}
      textAlign="center"
    >
      {children}
    </MyText>
  );
}

/** While the recap is being built. */
export function RecapLoadingScreen() {
  return (
    <Centered>
      <ActivityIndicator color={themeColors.dark.accent} size="large" />
      <Subtitle weight="700">Rewinding your year… 🎧</Subtitle>
    </Centered>
  );
}

/** Signed out: the recap needs an account. */
export function RecapSignInScreen({ year, onSignIn }: { year: number | null; onSignIn: () => void }) {
  return (
    <Centered>
      <Title size={26}>Your {year ?? "year-end"} recap is waiting 👀</Title>
      <Subtitle weight="600">Sign in to see what your ears have been up to.</Subtitle>
      <Pressable
        onPress={onSignIn}
        accessibilityRole="button"
        style={({ pressed }) => [styles.signIn, { opacity: pressed ? 0.85 : 1 }]}
      >
        <MyText weight="800" fontSize={moderateScale(15)} color={themeColors.dark.onAccent}>
          Sign in
        </MyText>
      </Pressable>
    </Centered>
  );
}

/** Outside the recap window. */
export function RecapClosedScreen() {
  return (
    <Centered>
      <Title size={24}>Recap isn't open right now 🎧</Title>
      <Subtitle weight="600">Keep listening. Your next one is already brewing.</Subtitle>
    </Centered>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    paddingHorizontal: 32,
  },
  signIn: {
    marginTop: 8,
    paddingHorizontal: 32,
    paddingVertical: 13,
    borderRadius: 999,
    backgroundColor: themeColors.dark.accent,
  },
});
