import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { YStack } from "tamagui";
import ConnectionErrorState from "src/components/ConnectionErrorState";
import MyText from "src/components/MyText";
import ScreenHeader from "src/components/ScreenHeader";
import { appToast } from "src/components/toast/appToastHelpers";
import { useNetwork } from "src/contexts/NetworkContext";
import { useConnectionErrorProps, useDismissOnBack } from "src/hooks";
import { useMiniPlayerBottomInset } from "src/features/Player/hooks/useMiniPlayerBottomInset";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import TasteProgress from "../components/TasteProgress";
import AlbumStep from "../components/steps/AlbumStep";
import ArtistStep from "../components/steps/ArtistStep";
import LanguageStep from "../components/steps/LanguageStep";
import PlaylistStep from "../components/steps/PlaylistStep";
import { useMyTaste, useSaveTaste } from "../queries/tasteQuery";
import { useTasteStore } from "../store/tasteStore";

const STEPS = [
  { title: "What do you listen to?", subtitle: "Pick your languages. Your first pick leads.", Body: LanguageStep },
  { title: "Who do you love?", subtitle: "Pick a few artists. More picks, better mixes.", Body: ArtistStep },
  { title: "Albums on repeat", subtitle: "From the artists you picked.", Body: AlbumStep },
  { title: "Your vibe", subtitle: "Moods and playlists to finish your Music DNA.", Body: PlaylistStep },
] as const;

const FOOTER_SPACE = verticalScale(96);

export default function TasteSetupPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);

  const draft = useTasteStore((s) => s.draft);
  const startDraft = useTasteStore((s) => s.startDraft);
  const { isOffline } = useNetwork();
  const { data: saved, isError, isFetching, fetchStatus, refetch } = useMyTaste();
  const connectionErrorProps = useConnectionErrorProps({ isOffline, refetch, isFetching });
  const save = useSaveTaste();
  // → the mini player floats over this screen while a song plays: keep the button above it
  const miniPlayerInset = useMiniPlayerBottomInset();

  // → start from what the listener saved before (editing), once. Never without it: finishing
  //   from a blank setup would replace the saved picks
  useEffect(() => {
    if (ready || !saved) return;
    startDraft(saved.picks);
    setReady(true);
  }, [ready, saved, startDraft]);
  const loadFailed = !saved && (isError || fetchStatus === "paused");

  const isLast = step === STEPS.length - 1;
  const goBack = () => (step > 0 ? setStep(step - 1) : router.back());
  useDismissOnBack(step > 0, goBack);

  const submit = (status: "completed" | "skipped") => {
    save.mutate(
      { ...draft, status },
      {
        onSuccess: () => {
          if (status === "completed") appToast.info("Your Music DNA is set");
          router.back();
        },
        onError: () => {
          if (status === "completed") appToast.error("Couldn't save your taste. Try again.");
          else router.back();
        },
      }
    );
  };

  const onNext = () => (isLast ? submit("completed") : setStep(step + 1));
  // → nothing loaded yet means nothing to save: Skip only leaves
  const onSkip = () => {
    if (!ready) router.back();
    else if (!save.isPending) submit("skipped");
  };
  const canContinue = ready && draft.languages.length > 0 && !save.isPending;
  const pickCount = [draft.artists, draft.albums, draft.playlists][step - 1]?.length ?? 0;
  const { title, subtitle, Body } = STEPS[step];

  return (
    <YStack flex={1} bg={themeColors.dark.background}>
      <ScreenHeader
        showBack
        onBackPress={goBack}
        rightContent={
          <MyText
            fontSize={moderateScale(14)}
            weight="700"
            color={themeColors.dark.textMuted}
            onPress={onSkip}
          >
            Skip
          </MyText>
        }
      />
      <TasteProgress step={step} total={STEPS.length} />

      <YStack px={scale(20)} pt={verticalScale(12)} pb={verticalScale(16)} gap={verticalScale(4)}>
        <MyText fontSize={moderateScale(24)} weight="800" color={themeColors.dark.onSurface}>
          {title}
        </MyText>
        <MyText fontSize={moderateScale(14)} color={themeColors.dark.textMuted}>
          {subtitle}
        </MyText>
      </YStack>

      <View style={{ flex: 1 }}>
        {ready ? (
          <Body bottomPadding={FOOTER_SPACE + miniPlayerInset} />
        ) : loadFailed ? (
          <ConnectionErrorState {...connectionErrorProps} showDownloadsCta={false} compact />
        ) : (
          <ActivityIndicator color={themeColors.dark.accent} />
        )}
      </View>

      <View
        style={{
          position: "absolute",
          left: scale(20),
          right: scale(20),
          bottom: verticalScale(20) + miniPlayerInset,
        }}
      >
        <Pressable
          onPress={onNext}
          disabled={!canContinue}
          style={({ pressed }) => ({
            height: verticalScale(52),
            borderRadius: verticalScale(26),
            backgroundColor: themeColors.dark.accent,
            alignItems: "center",
            justifyContent: "center",
            opacity: !canContinue ? 0.4 : pressed ? 0.85 : 1,
          })}
        >
          {save.isPending ? (
            <ActivityIndicator color={themeColors.dark.onAccent} />
          ) : (
            <MyText fontSize={moderateScale(16)} weight="800" color={themeColors.dark.onAccent}>
              {isLast ? "Finish" : pickCount > 0 ? `Next · ${pickCount} picked` : "Next"}
            </MyText>
          )}
        </Pressable>
      </View>
    </YStack>
  );
}
