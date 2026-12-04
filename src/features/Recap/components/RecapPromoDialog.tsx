import { Image, Pressable, StyleSheet, View } from "react-native";
import { AlertDialog } from "tamagui";
import MyText from "src/components/MyText";
import {
  DIALOG_CONTENT_ANIMATION,
  DIALOG_ENTER_STYLE,
  DIALOG_EXIT_STYLE,
  DIALOG_OVERLAY_ANIMATION,
  DIALOG_OVERLAY_OPACITY,
} from "src/components/dialogMotion";
import { useDismissOnBack } from "src/hooks/useDismissOnBack";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale } from "src/utils/functions/dimensions";

const PAKHI_BIRD_ICON = require("../../../../assets/images/pakhi-bird-icon.png");

type RecapPromoDialogProps = {
  open: boolean;
  year: number;
  onView: () => void;
  onLater: () => void;
};

/**
 * Frosted launch popup announcing the year's recap.
 * Opens with the same AlertDialog motion as the app's other dialogs.
 */
export default function RecapPromoDialog({
  open,
  year,
  onView,
  onLater,
}: RecapPromoDialogProps) {
  useDismissOnBack(open, onLater);

  if (!open) return null;

  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onLater()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay
          key="overlay"
          animation={DIALOG_OVERLAY_ANIMATION}
          opacity={DIALOG_OVERLAY_OPACITY}
          enterStyle={{ opacity: 0 }}
          exitStyle={{ opacity: 0 }}
        />
        <AlertDialog.Content
          key="content"
          animation={DIALOG_CONTENT_ANIMATION}
          enterStyle={DIALOG_ENTER_STYLE}
          exitStyle={DIALOG_EXIT_STYLE}
          width="90%"
          maxW={scale(340)}
          p={0}
          bg="transparent"
          borderWidth={0}
        >
          <View style={styles.card}>
            <View style={styles.brandRow}>
              <Image
                source={PAKHI_BIRD_ICON}
                style={{ width: moderateScale(30), height: moderateScale(30) }}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
              <MyText
                color={themeColors.dark.accent}
                fontSize={moderateScale(24)}
                style={{ fontFamily: "NeoNeon" }}
              >
                Pakhi Tunes
              </MyText>
            </View>

            <AlertDialog.Description>
              <MyText
                weight="700"
                fontSize={moderateScale(12)}
                color={themeColors.dark.onSurface}
                textAlign="center"
                style={{ marginTop: 18, opacity: 0.75 }}
              >
                Fresh out the oven: your {year} Recap 🍞
              </MyText>
            </AlertDialog.Description>

            <AlertDialog.Title>
              <MyText
                weight="900"
                fontSize={moderateScale(28)}
                color={themeColors.dark.onSurface}
                textAlign="center"
                style={{ marginTop: 8, lineHeight: moderateScale(34) }}
              >
                Your year,{"\n"}on repeat.
              </MyText>
            </AlertDialog.Title>

            <View style={styles.actions}>
              <Pressable
                onPress={onView}
                accessibilityRole="button"
                accessibilityLabel={`View your ${year} recap`}
                style={({ pressed }) => [
                  styles.primary,
                  { opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <MyText
                  weight="800"
                  fontSize={moderateScale(16)}
                  color={themeColors.dark.onAccent}
                >
                  Let's rewind ✨
                </MyText>
              </Pressable>

              <Pressable
                onPress={onLater}
                accessibilityRole="button"
                accessibilityLabel="Maybe later"
                hitSlop={8}
                style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
              >
                <MyText
                  weight="700"
                  fontSize={moderateScale(14)}
                  color={themeColors.dark.onSurface}
                  style={{ opacity: 0.6 }}
                >
                  Maybe later
                </MyText>
              </Pressable>
            </View>
          </View>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog>
  );
}

const styles = StyleSheet.create({
  // Frosted: the dark surface, slightly see-through, with a light glass edge.
  card: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 26,
    paddingBottom: 22,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    backgroundColor: "rgba(30,31,37,0.92)",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  actions: {
    alignSelf: "stretch",
    alignItems: "center",
    gap: 14,
    marginTop: 24,
  },
  primary: {
    alignSelf: "stretch",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 999,
    backgroundColor: themeColors.dark.accent,
  },
});
