import { useCallback, useMemo, useState, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { X } from "@tamagui/lucide-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import { appToast } from "src/components/toast/appToastHelpers";
import IntroSlide from "../slides/IntroSlide";
import MinutesSlide from "../slides/MinutesSlide";
import FirstSongSlide from "../slides/FirstSongSlide";
import TopArtistSlide from "../slides/TopArtistSlide";
import TopSongsSlide from "../slides/TopSongsSlide";
import ReplaySlide from "../slides/ReplaySlide";
import DiscoverySlide from "../slides/DiscoverySlide";
import PersonalitySlide from "../slides/PersonalitySlide";
import FinaleSlide, { FINALE_ACTIONS_HEIGHT } from "../slides/FinaleSlide";
import { RECAP_MOCK } from "../mock/recapMock";
import { getPersonality } from "../utils/recapPersonality";

type SlideActions = {
  onShare: () => void;
  onReplay: () => void;
};

/**
 * Temporary dev page for building recap slides with mock data.
 * Tap the right side for the next slide, the left side for the previous one.
 * Long-press to replay the current slide's animation.
 * The real story player (timers, hold to pause) replaces this once all slides exist.
 */
export default function RecapPreviewPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [replayKey, setReplayKey] = useState(0);

  const data = RECAP_MOCK;
  const personality = useMemo(() => getPersonality(data), [data]);

  const slides = useMemo<((a: SlideActions) => ReactNode)[]>(
    () => [
      () => <IntroSlide firstName={data.firstName} year={data.year} />,
      () => <MinutesSlide totalMinutes={data.totalMinutes} />,
      () => (
        <FirstSongSlide
          title={data.firstSong.title}
          artist={data.firstSong.artist}
          artworkUrl={data.firstSong.artworkUrl}
          firstPlayedAt={data.firstSong.firstPlayedAt}
        />
      ),
      () => <TopArtistSlide artists={data.topArtists} />,
      () => <TopSongsSlide songs={data.topSongs} />,
      () => (
        <ReplaySlide
          title={data.mostReplayed.title}
          artist={data.mostReplayed.artist}
          artworkUrl={data.mostReplayed.artworkUrl}
          playCount={data.mostReplayed.playCount}
        />
      ),
      () => (
        <DiscoverySlide
          uniqueSongs={data.uniqueSongs}
          uniqueArtists={data.uniqueArtists}
          languages={data.languages}
        />
      ),
      () => <PersonalitySlide personality={personality} />,
      (a) => (
        <FinaleSlide
          year={data.year}
          totalMinutes={data.totalMinutes}
          topArtist={data.topArtists[0]?.name}
          topSong={data.topSongs[0]?.title}
          personalityName={personality.name}
          personalityEmoji={personality.emoji}
          onShare={a.onShare}
          onReplay={a.onReplay}
        />
      ),
    ],
    [data, personality]
  );

  const isLast = index === slides.length - 1;

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => Math.min(slides.length - 1, Math.max(0, i + delta)));
      setReplayKey((k) => k + 1);
    },
    [slides.length]
  );

  const actions: SlideActions = {
    onShare: () => appToast.info("Sharing is coming soon 👀"),
    onReplay: () => {
      setIndex(0);
      setReplayKey((k) => k + 1);
    },
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <View key={`${index}-${replayKey}`} style={StyleSheet.absoluteFill}>
        {slides[index](actions)}
      </View>

      {/* Tap zones: left third = back, rest = next. On the last slide they
          stop above the action buttons so Share / Replay stay tappable. */}
      <View
        style={[
          styles.tapRow,
          { bottom: isLast ? FINALE_ACTIONS_HEIGHT : 0 },
        ]}
      >
        <Pressable
          style={{ flex: 1 }}
          onPress={() => go(-1)}
          onLongPress={() => setReplayKey((k) => k + 1)}
          accessibilityLabel="Previous slide"
        />
        <Pressable
          style={{ flex: 2 }}
          onPress={() => go(1)}
          onLongPress={() => setReplayKey((k) => k + 1)}
          accessibilityLabel="Next slide"
        />
      </View>

      {/* Progress segments, like stories. */}
      <View style={[styles.progressRow, { top: insets.top + 8 }]}>
        {slides.map((_, i) => (
          <View
            key={i}
            style={[styles.segment, { opacity: i <= index ? 1 : 0.25 }]}
          />
        ))}
      </View>

      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Close recap"
        hitSlop={12}
        style={[styles.close, { top: insets.top + 20 }]}
      >
        <X size={moderateScale(24)} color={themeColors.dark.onSurface} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: themeColors.dark.background,
  },
  tapRow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
  },
  progressRow: {
    position: "absolute",
    left: 12,
    right: 12,
    flexDirection: "row",
    gap: 4,
  },
  segment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: themeColors.dark.onSurface,
  },
  close: {
    position: "absolute",
    right: 16,
    padding: 6,
  },
});
