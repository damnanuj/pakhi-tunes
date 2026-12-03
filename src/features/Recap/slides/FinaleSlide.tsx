import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, { FadeIn, FadeInUp, ZoomIn } from "react-native-reanimated";
import { Repeat, Share2 } from "@tamagui/lucide-icons";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import GlowOrb from "../components/GlowOrb";
import { formatCount } from "../utils/recapFormat";

/** Height reserved at the bottom for the action buttons. */
export const FINALE_ACTIONS_HEIGHT = 120;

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

function CardRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.cardRow}>
      <MyText
        weight="700"
        fontSize={moderateScale(11)}
        color={themeColors.dark.onAccent}
        style={{
          opacity: 0.6,
          letterSpacing: moderateScale(1.5),
          textTransform: "uppercase",
        }}
      >
        {label}
      </MyText>
      <MyText
        weight="900"
        fontSize={moderateScale(20)}
        color={themeColors.dark.onAccent}
        numberOfLines={1}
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
  const cardWidth = Math.min(short * 0.8, 360);

  return (
    <View style={styles.root}>
      <GlowOrb
        size={short * 1.1}
        top={height * 0.08}
        left={(width - short * 1.1) / 2}
        opacity={0.1}
      />

      <View style={styles.content}>
        <Animated.View
          entering={ZoomIn.delay(150).springify().damping(13)}
          style={[styles.card, { width: cardWidth }]}
        >
          <MyText
            fontSize={moderateScale(30)}
            color={themeColors.dark.onAccent}
            style={{ fontFamily: "NeoNeon" }}
          >
            Pakhi Tunes
          </MyText>
          <MyText
            weight="900"
            fontSize={moderateScale(40)}
            color={themeColors.dark.onAccent}
            style={{ lineHeight: moderateScale(46), marginBottom: 10 }}
          >
            My {year}
          </MyText>

          <CardRow label="Minutes" value={formatCount(totalMinutes)} />
          {topArtist ? <CardRow label="Top artist" value={topArtist} /> : null}
          {topSong ? <CardRow label="Top song" value={topSong} /> : null}
          <CardRow
            label="Listener type"
            value={`${personalityEmoji} ${personalityName}`}
          />

          <View style={styles.cardFooter}>
            <MyText
              weight="800"
              fontSize={moderateScale(13)}
              color={themeColors.dark.onAccent}
            >
              ₹0 paid · 0 ads heard
            </MyText>
          </View>
        </Animated.View>

        <Animated.View entering={FadeIn.delay(900).duration(600)}>
          <MyText
            weight="800"
            fontSize={moderateScale(20)}
            color={themeColors.dark.onSurface}
            textAlign="center"
            style={{ marginTop: 22 }}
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
  card: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    borderRadius: 28,
    backgroundColor: themeColors.dark.accent,
    transform: [{ rotate: "-2deg" }],
  },
  cardRow: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.12)",
  },
  cardFooter: {
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 2,
    borderTopColor: themeColors.dark.onAccent,
    alignItems: "center",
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
    borderColor: themeColors.dark.onSurface,
  },
});
