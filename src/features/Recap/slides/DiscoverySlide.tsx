import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, { FadeIn, FadeInDown, ZoomIn } from "react-native-reanimated";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import GlowOrb from "../components/GlowOrb";
import SlideLabel from "../components/SlideLabel";
import { useCountUp } from "../components/useCountUp";
import { formatCount } from "../utils/recapFormat";
import type { RecapLanguage } from "../types/recap.types";

const COUNT_DURATION_MS = 1500;
const SONGS_DELAY_MS = 400;
const ARTISTS_DELAY_MS = 900;
const CHIPS_DELAY_MS = ARTISTS_DELAY_MS + COUNT_DURATION_MS - 300;
const MAX_CHIPS = 5;

type DiscoverySlideProps = {
  uniqueSongs: number;
  uniqueArtists: number;
  /** Highest first. */
  languages: RecapLanguage[];
};

function BigCounter({
  value,
  label,
  delay,
  fontSize,
}: {
  value: number;
  label: string;
  delay: number;
  fontSize: number;
}) {
  const counted = useCountUp(value, delay, COUNT_DURATION_MS);

  return (
    <Animated.View
      entering={FadeInDown.delay(delay - 200).duration(400)}
      style={styles.counter}
    >
      <MyText
        weight="900"
        fontSize={fontSize}
        color={themeColors.dark.accent}
        style={{
          lineHeight: fontSize * 1.08,
          includeFontPadding: false,
          fontVariant: ["tabular-nums"],
        }}
      >
        {formatCount(counted)}
      </MyText>
      <MyText
        weight="800"
        fontSize={moderateScale(22)}
        color={themeColors.dark.onSurface}
        style={{ marginLeft: 10, marginBottom: fontSize * 0.14 }}
      >
        {label}
      </MyText>
    </Animated.View>
  );
}

export default function DiscoverySlide({
  uniqueSongs,
  uniqueArtists,
  languages,
}: DiscoverySlideProps) {
  const { width, height } = useWindowDimensions();
  const short = Math.min(width, height);
  const counterFontSize = Math.min(short * 0.2, 112);
  const topLanguage = languages[0]?.name;
  const chips = languages.slice(0, MAX_CHIPS);

  return (
    <View style={styles.root}>
      <GlowOrb
        size={short * 0.85}
        top={height * 0.1}
        left={width - short * 0.55}
        opacity={0.07}
      />

      <View style={styles.content}>
        <SlideLabel>You get around 😏</SlideLabel>

        <View style={styles.center}>
          <BigCounter
            value={uniqueSongs}
            label={uniqueSongs === 1 ? "song" : "songs"}
            delay={SONGS_DELAY_MS}
            fontSize={counterFontSize}
          />
          <BigCounter
            value={uniqueArtists}
            label={uniqueArtists === 1 ? "artist" : "artists"}
            delay={ARTISTS_DELAY_MS}
            fontSize={counterFontSize}
          />

          {chips.length ? (
            <View style={styles.chips}>
              {chips.map((lang, i) => (
                <Animated.View
                  key={lang.name}
                  entering={ZoomIn.delay(CHIPS_DELAY_MS + i * 150).springify()}
                  style={[styles.chip, i === 0 && styles.chipTop]}
                >
                  <MyText
                    weight="800"
                    fontSize={moderateScale(14)}
                    color={
                      i === 0
                        ? themeColors.dark.onAccent
                        : themeColors.dark.onSurface
                    }
                  >
                    {lang.name}
                  </MyText>
                </Animated.View>
              ))}
            </View>
          ) : null}
        </View>

        {topLanguage ? (
          <Animated.View
            entering={FadeIn.delay(CHIPS_DELAY_MS + chips.length * 150 + 300).duration(600)}
          >
            <MyText
              weight="700"
              fontSize={moderateScale(18)}
              color={themeColors.dark.onSurface}
              textAlign="center"
            >
              {topLanguage} ran your year 🔥
            </MyText>
          </Animated.View>
        ) : (
          <View />
        )}
      </View>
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 96,
    paddingBottom: 64,
  },
  center: {
    alignItems: "center",
  },
  counter: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    marginTop: 28,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: themeColors.dark.borderSecondary,
    backgroundColor: themeColors.dark.surface,
  },
  chipTop: {
    backgroundColor: themeColors.dark.accent,
    borderColor: themeColors.dark.accent,
  },
});
