import { Image, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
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
import SpinningVinyl from "./SpinningVinyl";

const PAKHI_BIRD_ICON = require("../../../../assets/images/pakhi-bird-icon.png");
const CARD_MAX_WIDTH = 340;

type RecapPromoDialogProps = {
  open: boolean;
  year: number;
  onView: () => void;
  onLater: () => void;
};

/**
 * Launch popup announcing the year's recap, styled as a record sleeve with
 * the vinyl sliding out of the right edge. Opens with the same AlertDialog
 * motion as the app's other dialogs.
 */
export default function RecapPromoDialog({
  open,
  year,
  onView,
  onLater,
}: RecapPromoDialogProps) {
  const { width } = useWindowDimensions();
  useDismissOnBack(open, onLater);

  if (!open) return null;

  const cardWidth = Math.min(width * 0.9, scale(CARD_MAX_WIDTH));
  const vinylSize = cardWidth * 0.62;
  const yearSize = Math.min(cardWidth * 0.26, 92);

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
          width={cardWidth}
          p={0}
          bg="transparent"
          borderWidth={0}
        >
          <View style={styles.sleeve}>
            {/* The record, half out of the sleeve on the right. */}
            <View
              pointerEvents="none"
              style={[
                styles.vinylSlot,
                { width: vinylSize, height: vinylSize, right: -vinylSize * 0.46 },
              ]}
            >
              <SpinningVinyl size={vinylSize} durationMs={6000}>
                <View
                  style={[
                    styles.vinylLabel,
                    {
                      width: vinylSize * 0.42,
                      height: vinylSize * 0.42,
                      borderRadius: vinylSize * 0.21,
                    },
                  ]}
                >
                  <Image
                    source={PAKHI_BIRD_ICON}
                    style={{ width: vinylSize * 0.3, height: vinylSize * 0.3 }}
                    resizeMode="contain"
                    accessibilityIgnoresInvertColors
                  />
                </View>
              </SpinningVinyl>
            </View>

            {/* Top block stays left of the record so nothing runs under it. */}
            <View style={{ paddingRight: vinylSize * 0.5 }}>
              <View style={styles.kickerRow}>
                <View style={styles.liveDot} />
                <MyText
                  weight="800"
                  fontSize={moderateScale(11)}
                  color={themeColors.dark.onSurface}
                  style={styles.kicker}
                >
                  Just dropped · Side A
                </MyText>
            </View>

            <MyText
              color={themeColors.dark.accent}
              fontSize={yearSize}
              style={{
                fontFamily: "NeoNeon",
                lineHeight: yearSize * 1.1,
                marginTop: 10,
                includeFontPadding: false,
              }}
            >
              {year}
            </MyText>

            <AlertDialog.Title>
              <MyText
                weight="900"
                fontSize={moderateScale(24)}
                color={themeColors.dark.onSurface}
                style={{ marginTop: 14, lineHeight: moderateScale(30) }}
              >
                Your {year}, remixed.
              </MyText>
            </AlertDialog.Title>
            </View>

            <AlertDialog.Description>
              <MyText
                weight="600"
                fontSize={moderateScale(14)}
                color={themeColors.dark.onSurface}
                style={{ marginTop: 6, lineHeight: moderateScale(20), opacity: 0.7 }}
              >
                Every replay. Every 2am song. Every skip you'll deny. 👀
              </MyText>
            </AlertDialog.Description>

            <View style={styles.actions}>
              <Pressable
                onPress={onView}
                accessibilityRole="button"
                accessibilityLabel={`Play your ${year} recap`}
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
                  Play my recap ▶
                </MyText>
              </Pressable>

              <Pressable
                onPress={onLater}
                accessibilityRole="button"
                accessibilityLabel="Later"
                hitSlop={8}
                style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
              >
                <MyText
                  weight="700"
                  fontSize={moderateScale(14)}
                  color={themeColors.dark.onSurface}
                  style={{ opacity: 0.6 }}
                >
                  Later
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
  // Frosted record sleeve: dark surface, slightly see-through, glass edge.
  sleeve: {
    overflow: "hidden",
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    backgroundColor: "rgba(30,31,37,0.94)",
  },
  vinylSlot: {
    position: "absolute",
    top: 18,
  },
  vinylLabel: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: themeColors.dark.accent,
  },
  kickerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: themeColors.dark.accent,
  },
  kicker: {
    letterSpacing: 1.5,
    textTransform: "uppercase",
    opacity: 0.8,
  },
  actions: {
    alignItems: "center",
    gap: 14,
    marginTop: 22,
  },
  primary: {
    alignSelf: "stretch",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 999,
    backgroundColor: themeColors.dark.accent,
  },
});
