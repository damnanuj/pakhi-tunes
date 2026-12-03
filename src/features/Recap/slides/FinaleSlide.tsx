import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, { FadeIn, FadeInUp, ZoomIn } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Repeat, Share2 } from "@tamagui/lucide-icons";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import GlowOrb from "../components/GlowOrb";
import { formatCount } from "../utils/recapFormat";

/** Height reserved at the bottom for the action buttons. */
export const FINALE_ACTIONS_HEIGHT = 120;

const CARD_GRADIENT = ["#24252c", "#141416", "#0b0b0c"] as const;

type FinaleSlideProps = {
  year: number;
  totalMinutes: number;
  topArtist?: string;
  topSong?: string;
  personalityName: string;
  personalityEmoji: string;
  onShare: () => void;
  onReplay: () => void;
};

function Label({ children }: { children: string }) {
  return (
    <MyText
      weight="700"
      fontSize={moderateScale(10)}
      color={themeColors.dark.textMuted}
      style={{ letterSpacing: moderateScale(1.5), textTransform: "uppercase" }}
    >
      {children}
    </MyText>
  );
}

function GridStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.gridCell}>
      <Label>{label}</Label>
      <MyText
        weight="800"
        fontSize={moderateScale(16)}
        color={themeColors.dark.onSurface}
        numberOfLines={2}
        style={{ marginTop: 4 }}
      >
        {value}
      </MyText>
    </View>
  );
}

export default function FinaleSlide({
  year,
  totalMinutes,
  topArtist,
  topSong,
  personalityName,
  personalityEmoji,
  onShare,
  onReplay,
}: FinaleSlideProps) {
  const { width, height } = useWindowDimensions();
  const short = Math.min(width, height);
  const cardWidth = Math.min(short * 0.82, 360);
  const heroSize = Math.min(short * 0.14, 64);

  return (
    <View style={styles.root}>
      <GlowOrb
        size={short * 0.9}
        top={height * 0.14}
        left={(width - short * 0.9) / 2}
        opacity={0.05}
      />

      <View style={styles.content}>
        <Animated.View
          entering={ZoomIn.delay(150).springify().damping(14)}
          style={[styles.cardShadow, { width: cardWidth }]}
        >
          <LinearGradient
            colors={CARD_GRADIENT}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.card}
          >
            {/* Header */}
            <View style={styles.headerRow}>
              <MyText
                fontSize={moderateScale(20)}
                color={themeColors.dark.accent}
                style={{ fontFamily: "NeoNeon" }}
              >
                Pakhi Tunes
              </MyText>
              <View style={styles.recapTag}>
                <MyText
                  weight="800"
                  fontSize={moderateScale(10)}
                  color={themeColors.dark.onSurface}
                  style={{ letterSpacing: moderateScale(1.5) }}
                >
                  RECAP
                </MyText>
              </View>
            </View>

            <MyText
              weight="900"
              fontSize={moderateScale(34)}
              color={themeColors.dark.onSurface}
              style={{ marginTop: 6, lineHeight: moderateScale(40) }}
            >
              My{" "}
              <MyText
                weight="900"
                fontSize={moderateScale(34)}
                color={themeColors.dark.accent}
              >
                {year}
              </MyText>
            </MyText>

            <View style={styles.accentBar} />

            {/* Hero stat */}
            <MyText
              weight="900"
              fontSize={heroSize}
              color={themeColors.dark.onSurface}
              style={{
                lineHeight: heroSize * 1.1,
                includeFontPadding: false,
                fontVariant: ["tabular-nums"],
              }}
            >
              {formatCount(totalMinutes)}
            </MyText>
            <Label>Minutes listened</Label>

            {/* Two-column stats */}
            <View style={styles.grid}>
              {topArtist ? <GridStat label="Top artist" value={topArtist} /> : null}
              {topSong ? <GridStat label="Top song" value={topSong} /> : null}
            </View>

            {/* Listener type */}
            <View style={styles.typeRow}>
              <View style={styles.emojiBubble}>
                <MyText fontSize={moderateScale(20)}>{personalityEmoji}</MyText>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Label>Listener type</Label>
                <MyText
                  weight="800"
                  fontSize={moderateScale(16)}
                  color={themeColors.dark.onSurface}
                  numberOfLines={1}
                  style={{ marginTop: 2 }}
                >
                  {personalityName}
                </MyText>
              </View>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <MyText
                weight="700"
                fontSize={moderateScale(12)}
                color={themeColors.dark.textMuted}
              >
                ₹0 paid · 0 ads heard
              </MyText>
              <View style={styles.footerDot} />
            </View>
          </LinearGradient>
        </Animated.View>

        <Animated.View entering={FadeIn.delay(900).duration(600)}>
          <MyText
            weight="800"
            fontSize={moderateScale(18)}
            color={themeColors.dark.onSurface}
            textAlign="center"
            style={{ marginTop: 24 }}
          >
            {year} sorted. Same time next year? 😏
          </MyText>
        </Animated.View>
      </View>

      <Animated.View
        entering={FadeInUp.delay(1200).duration(500)}
        style={[styles.actions, { height: FINALE_ACTIONS_HEIGHT }]}
      >
        <Pressable
          onPress={onShare}
          accessibilityRole="button"
          accessibilityLabel="Share your recap"
          style={({ pressed }) => [
            styles.button,
            styles.buttonPrimary,
            { opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Share2 size={moderateScale(18)} color={themeColors.dark.onAccent} />
          <MyText
            weight="800"
            fontSize={moderateScale(15)}
            color={themeColors.dark.onAccent}
          >
            Share
          </MyText>
        </Pressable>
        <Pressable
          onPress={onReplay}
          accessibilityRole="button"
          accessibilityLabel="Replay your recap"
          style={({ pressed }) => [
            styles.button,
            styles.buttonGhost,
            { opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Repeat size={moderateScale(18)} color={themeColors.dark.onSurface} />
          <MyText
            weight="800"
            fontSize={moderateScale(15)}
            color={themeColors.dark.onSurface}
          >
            Replay
          </MyText>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: themeColors.dark.background,
    overflow: "hidden",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: FINALE_ACTIONS_HEIGHT,
  },
  cardShadow: {
    borderRadius: 28,
    elevation: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
  },
  card: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: themeColors.dark.borderSecondary,
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 18,
    overflow: "hidden",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  recapTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: themeColors.dark.borderSecondary,
  },
  accentBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: themeColors.dark.accent,
    marginTop: 14,
    marginBottom: 16,
  },
  grid: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: themeColors.dark.borderSecondary,
  },
  gridCell: {
    flex: 1,
    minWidth: 0,
  },
  typeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 16,
    padding: 12,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  emojiBubble: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: themeColors.dark.background,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: themeColors.dark.borderSecondary,
    borderStyle: "dashed",
  },
  footerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: themeColors.dark.accent,
  },
  actions: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 999,
    minWidth: 130,
  },
  buttonPrimary: {
    backgroundColor: themeColors.dark.accent,
  },
  buttonGhost: {
    borderWidth: 1.5,
    borderColor: themeColors.dark.borderSecondary,
  },
});
