import { useCallback, useMemo, useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { X } from "@tamagui/lucide-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import MyText from "src/components/MyText";
import ConnectionErrorState from "src/components/ConnectionErrorState";
import { appToast } from "src/components/toast/appToastHelpers";
import { useNetwork } from "src/contexts/NetworkContext";
import { useAuth } from "src/features/auth/hooks/useAuth";
import { useConnectionErrorProps } from "src/hooks/useConnectionErrorProps";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import { FINALE_ACTIONS_HEIGHT } from "../slides/FinaleSlide";
import { useRecap } from "../queries/recapQuery";
import { buildRecapSlides, type SlideActions } from "../utils/buildRecapSlides";

const RECAP_YEAR = new Date().getFullYear();

/** Full-screen recap: tap right for next, left for back, long-press to replay. */
export default function RecapPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, isAuthenticated, isHydrated } = useAuth();
  const { isOffline } = useNetwork();
  const { data, isPending, isError, refetch, isFetching } = useRecap(
    RECAP_YEAR,
    isAuthenticated ? user?.id : undefined
  );
  const errorProps = useConnectionErrorProps({ isOffline, refetch, isFetching });

  const [index, setIndex] = useState(0);
  const [replayKey, setReplayKey] = useState(0);

  const slides = useMemo(() => (data ? buildRecapSlides(data) : []), [data]);
  const slide = slides[index];

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => Math.min(slides.length - 1, Math.max(0, i + delta)));
      setReplayKey((k) => k + 1);
    },
    [slides.length]
  );

  const replaySlide = useCallback(() => setReplayKey((k) => k + 1), []);

  const actions: SlideActions = useMemo(
    () => ({
      onShare: () => appToast.info("Sharing is coming soon 👀"),
      onReplay: () => {
        setIndex(0);
        setReplayKey((k) => k + 1);
      },
    }),
    []
  );

  const closeButton = (
    <Pressable
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel="Close recap"
      hitSlop={12}
      style={[styles.close, { top: insets.top + 20 }]}
    >
      <X size={moderateScale(24)} color={themeColors.dark.onSurface} />
    </Pressable>
  );

  let body: ReactNode;
  if (!isHydrated || (isAuthenticated && isPending && !isError)) {
    body = (
      <View style={styles.centered}>
        <ActivityIndicator color={themeColors.dark.accent} size="large" />
        <MyText
          weight="700"
          fontSize={moderateScale(15)}
          color={themeColors.dark.textMuted}
          textAlign="center"
        >
          Rewinding your year… 🎧
        </MyText>
      </View>
    );
  } else if (!isAuthenticated) {
    body = (
      <View style={styles.centered}>
        <MyText
          weight="900"
          fontSize={moderateScale(26)}
          color={themeColors.dark.onSurface}
          textAlign="center"
        >
          Your {RECAP_YEAR} recap is waiting 👀
        </MyText>
        <MyText
          weight="600"
          fontSize={moderateScale(15)}
          color={themeColors.dark.textMuted}
          textAlign="center"
        >
          Sign in to see what your ears have been up to.
        </MyText>
        <Pressable
          onPress={() =>
            router.push({
              pathname: "/auth",
              params: { mode: "signin", redirect: "/recap" },
            })
          }
          accessibilityRole="button"
          style={({ pressed }) => [styles.signIn, { opacity: pressed ? 0.85 : 1 }]}
        >
          <MyText
            weight="800"
            fontSize={moderateScale(15)}
            color={themeColors.dark.onAccent}
          >
            Sign in
          </MyText>
        </Pressable>
      </View>
    );
  } else if (isError || !slide) {
    body = (
      <ConnectionErrorState
        {...errorProps}
        title={isOffline ? undefined : "Couldn't load your recap"}
        showDownloadsCta={false}
      />
    );
  } else {
    const isLast = index === slides.length - 1;
    body = (
      <>
        <View key={`${slide.key}-${replayKey}`} style={StyleSheet.absoluteFill}>
          {slide.render(actions)}
        </View>

        {/* Left third goes back, the rest goes forward. Stops above a
            slide's own buttons so they stay tappable. */}
        <View
          style={[
            styles.tapRow,
            { bottom: slide.hasActions ? FINALE_ACTIONS_HEIGHT : 0 },
          ]}
        >
          <Pressable
            style={{ flex: 1 }}
            onPress={() => go(-1)}
            onLongPress={replaySlide}
            accessibilityLabel="Previous slide"
          />
          <Pressable
            style={{ flex: 2 }}
            onPress={() => (isLast ? router.back() : go(1))}
            onLongPress={replaySlide}
            accessibilityLabel={isLast ? "Close recap" : "Next slide"}
          />
        </View>

        <View style={[styles.progressRow, { top: insets.top + 8 }]}>
          {slides.map((s, i) => (
            <View
              key={s.key}
              style={[styles.segment, { opacity: i <= index ? 1 : 0.25 }]}
            />
          ))}
        </View>
      </>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {body}
      {closeButton}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: themeColors.dark.background,
  },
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
