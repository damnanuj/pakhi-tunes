import { useCallback, useMemo, useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ConnectionErrorState from "src/components/ConnectionErrorState";
import { useNetwork } from "src/contexts/NetworkContext";
import { useAuth } from "src/features/auth/hooks/useAuth";
import { useConnectionErrorProps } from "src/hooks/useConnectionErrorProps";
import themeColors from "src/utils/theme/colors";
import { useRecapAvailability } from "../hooks/useRecapAvailability";
import { useRecapVisitTracking } from "../hooks/useRecapVisitTracking";
import { useStoryTimer } from "../hooks/useStoryTimer";
import { useMarkRecapViewed, useRecap } from "../queries/recapQuery";
import { trackRecapEvent } from "../services/recapAnalytics";
import { buildRecapSlides, type SlideActions } from "../slides/registry";
import RecapCloseButton from "../story/RecapCloseButton";
import {
  RecapClosedScreen,
  RecapLoadingScreen,
  RecapSignInScreen,
} from "../story/RecapStateScreens";
import StoryProgressBar from "../story/StoryProgressBar";
import StoryTapZones from "../story/StoryTapZones";

const SLIDE_DURATION_MS = 5000;

/**
 * Full-screen recap. Each slide plays for 5 seconds, then moves on.
 * Tap right for next, left for back; hold anywhere to pause.
 */
export default function RecapPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isAuthenticated, isHydrated } = useAuth();
  const { isOffline } = useNetwork();
  const { available, year, userId } = useRecapAvailability();
  const { data, isPending, isError, refetch, isFetching } = useRecap(
    available ? year : null,
    userId
  );
  const { mutate: markViewed } = useMarkRecapViewed(year, userId);
  const errorProps = useConnectionErrorProps({ isOffline, refetch, isFetching });

  const [index, setIndex] = useState(0);
  const [replayKey, setReplayKey] = useState(0);

  const slides = useMemo(() => (data ? buildRecapSlides(data) : []), [data]);
  const slide = slides[index];

  useRecapVisitTracking({
    year,
    loaded: Boolean(data),
    index,
    slideCount: slides.length,
    markViewed,
  });

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => Math.min(slides.length - 1, Math.max(0, i + delta)));
      setReplayKey((k) => k + 1);
    },
    [slides.length]
  );
  const goNext = useCallback(() => go(1), [go]);

  const { progress, pause, resume, isLastSlide } = useStoryTimer({
    index,
    replayKey,
    slideCount: slides.length,
    durationMs: SLIDE_DURATION_MS,
    onNext: goNext,
  });

  const actions: SlideActions = useMemo(
    () => ({
      onReplay: () => {
        trackRecapEvent(year, "replay_clicked");
        setIndex(0);
        setReplayKey((k) => k + 1);
      },
    }),
    [year]
  );

  let body: ReactNode;
  if (!isHydrated || (available && isPending && !isError)) {
    body = <RecapLoadingScreen />;
  } else if (!isAuthenticated) {
    body = (
      <RecapSignInScreen
        year={year}
        onSignIn={() =>
          router.push({ pathname: "/auth", params: { mode: "signin", redirect: "/recap" } })
        }
      />
    );
  } else if (!available) {
    body = <RecapClosedScreen />;
  } else if (isError || !slide) {
    body = (
      <ConnectionErrorState
        {...errorProps}
        title={isOffline ? undefined : "Couldn't load your recap"}
        showDownloadsCta={false}
      />
    );
  } else {
    body = (
      <>
        <View key={`${slide.key}-${replayKey}`} style={StyleSheet.absoluteFill}>
          {slide.render(actions)}
        </View>
        <StoryTapZones
          bottomInset={slide.bottomInset ?? 0}
          isLastSlide={isLastSlide}
          onBack={() => go(-1)}
          onNext={() => (isLastSlide ? router.back() : go(1))}
          onPause={pause}
          onResume={resume}
        />
        <StoryProgressBar
          keys={slides.map((s) => s.key)}
          index={index}
          progress={progress}
          top={insets.top + 8}
        />
      </>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {body}
      <RecapCloseButton top={insets.top + 20} onPress={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: themeColors.dark.background,
  },
});
