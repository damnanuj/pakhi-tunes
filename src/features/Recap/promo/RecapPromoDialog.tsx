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
import SpinningVinyl from "../components/SpinningVinyl";

const PAKHI_BIRD_ICON = require("../../../../assets/images/pakhi-bird-icon.png");
const CARD_MAX_WIDTH = 340;
const SLEEVE_PADDING_TOP = 28;
const KICKER_HEIGHT = 16;
const KICKER_TO_YEAR = 12;
const SLEEVE_PADDING_X = 24;
const YEAR_TO_VINYL_GAP = 12;

type RecapPromoDialogProps = {
  open: boolean;
  year: number;
  onView: () => void;
  onLater: () => void;
};

/**
 * Launch popup announcing the year's recap, styled as a record sleeve with
 * a spinning vinyl beside the year. Opens with the same AlertDialog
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
  const vinylSize = cardWidth * 0.42;
  const yearSize = Math.min(cardWidth * 0.25, 90);
  const yearText = String(year);
  // Centre the record beside the stacked year.
  const yearCentre = SLEEVE_PADDING_TOP + KICKER_HEIGHT + KICKER_TO_YEAR + yearSize;
  const vinylTop = yearCentre - vinylSize / 2;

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
            {/* The record, fully inside the card beside the year. */}
            <View
              pointerEvents="none"
              style={[
                styles.vinylSlot,
                {
                  width: vinylSize,
                  height: vinylSize,
                  right: SLEEVE_PADDING_X,
                  top: vinylTop,
                },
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

            {/* Full width above the record; one line, shrinks rather than wraps. */}
            <MyText
              weight="800"
              fontSize={moderateScale(11)}
              color={themeColors.dark.onSurface}
              numberOfLines={1}
              adjustsFontSizeToFit
              style={styles.kicker}
            >
              Fresh out the oven 🍞
            </MyText>

            {/* The year stays left of the record so nothing runs under it. */}
            <View style={{ paddingRight: vinylSize + YEAR_TO_VINYL_GAP }}>
              {/* Stacked as "20" over "26" in the brand font. */}
              <View style={{ marginTop: KICKER_TO_YEAR }}>
                {[yearText.slice(0, 2), yearText.slice(2)].map((part, i) => (
                  <MyText
                    key={i}
                    color={themeColors.dark.accent}
                    fontSize={yearSize}
                    numberOfLines={1}
                    style={{
                      fontFamily: "NeoNeon",
                      lineHeight: yearSize,
                      includeFontPadding: false,
                    }}
                  >
                    {part}
                  </MyText>
                ))}
              </View>
            </View>

            {/* Title/Description render as text, and margins on nested text are
                ignored, so the spacing lives on these View wrappers. */}
            <View style={styles.titleBlock}>
              <AlertDialog.Title>
                <MyText
                  weight="900"
                  fontSize={moderateScale(24)}
                  color={themeColors.dark.onSurface}
                  style={{ lineHeight: moderateScale(30) }}
                >
                  You had a year. We kept the receipts.
                </MyText>
              </AlertDialog.Title>
            </View>

            <View style={styles.descriptionBlock}>
              <AlertDialog.Description>
                <MyText
                  weight="600"
                  fontSize={moderateScale(14)}
                  color={themeColors.dark.onSurface}
                  style={{ lineHeight: moderateScale(21), opacity: 0.7 }}
                >
                  Every loop. Every late-night song. Every chorus you screamed alone. 🎤
                </MyText>
              </AlertDialog.Description>
            </View>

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
    paddingHorizontal: SLEEVE_PADDING_X,
    paddingTop: SLEEVE_PADDING_TOP,
    paddingBottom: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    backgroundColor: "rgba(30,31,37,0.94)",
  },
  vinylSlot: {
    position: "absolute",
  },
  vinylLabel: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: themeColors.dark.accent,
  },
  kicker: {
    letterSpacing: 1.5,
    textTransform: "uppercase",
    opacity: 0.8,
  },
  titleBlock: {
    marginTop: 26,
  },
  descriptionBlock: {
    marginTop: 16,
  },
  actions: {
    alignItems: "center",
    gap: 16,
    marginTop: 28,
  },
  primary: {
    alignSelf: "stretch",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 999,
    backgroundColor: themeColors.dark.accent,
  },
});
