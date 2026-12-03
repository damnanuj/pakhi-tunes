import { memo, type ReactNode } from "react";
import { Image, Pressable, ScrollView, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import { useNetwork } from "src/contexts/NetworkContext";
import themeColors from "src/utils/theme/colors";
import {
  moderateScale,
  scale,
  verticalScale,
} from "src/utils/functions/dimensions";
import { useSongLyrics } from "../queries/songLyricsQuery";
import type { ActiveTrack } from "../types";

const EDGE_FADE_HEIGHT = verticalScale(28);
const LINE_FONT_SIZE = moderateScale(17);
const LINE_HEIGHT = moderateScale(26);
const STANZA_GAP = verticalScale(14);
const SKELETON_WIDTHS = [0.82, 0.64, 0.9, 0.55, 0.76, 0.6];

const BG = themeColors.dark.background;
const BG_TRANSPARENT = "rgba(0,0,0,0)";

function CompactTrackRow({ track }: { track: ActiveTrack }) {
  const thumb = moderateScale(44);
  return (
    <XStack items="center" gap={scale(12)} style={{ alignSelf: "stretch" }}>
      <View
        style={{
          width: thumb,
          height: thumb,
          borderRadius: moderateScale(8),
          overflow: "hidden",
          backgroundColor: themeColors.dark.surface,
        }}
      >
        {track.artworkUrl ? (
          <Image
            source={{ uri: track.artworkUrl }}
            style={{ width: "100%", height: "100%" }}
            resizeMode="cover"
          />
        ) : null}
      </View>
      <YStack flex={1} style={{ minWidth: 0 }}>
        <MyText
          fontSize={moderateScale(16)}
          weight="700"
          color={themeColors.dark.onSurface}
          numberOfLines={1}
        >
          {track.title}
        </MyText>
        <MyText
          fontSize={moderateScale(13)}
          weight="500"
          color={themeColors.dark.textMuted}
          numberOfLines={1}
        >
          {track.artist}
        </MyText>
      </YStack>
    </XStack>
  );
}

function CenteredMessage({ children }: { children: ReactNode }) {
  return (
    <YStack
      flex={1}
      items="center"
      justify="center"
      gap={verticalScale(12)}
      px={scale(16)}
    >
      {children}
    </YStack>
  );
}

function MessageText({ children }: { children: ReactNode }) {
  return (
    <MyText
      fontSize={moderateScale(15)}
      weight="600"
      color={themeColors.dark.textMuted}
      textAlign="center"
    >
      {children}
    </MyText>
  );
}

function LyricsSkeleton() {
  return (
    <YStack gap={verticalScale(14)} pt={verticalScale(12)}>
      {SKELETON_WIDTHS.map((w, i) => (
        <SkeletonPlaceholder
          key={i}
          width={scale(300) * w}
          height={moderateScale(18)}
          borderRadius={moderateScale(6)}
        />
      ))}
    </YStack>
  );
}

function LyricsPanel({ track }: { track: ActiveTrack }) {
  const { isOffline } = useNetwork();
  const { data, isPending, isError, refetch, isRefetching } = useSongLyrics(
    track.id,
    true
  );

  let body: ReactNode;
  if (data) {
    body = (
      <View style={{ flex: 1, minHeight: 0 }}>
        {/* Keyed by song so a track change starts the new lyrics at the top. */}
        <ScrollView
          key={track.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: EDGE_FADE_HEIGHT,
            paddingBottom: EDGE_FADE_HEIGHT,
          }}
        >
          {data.lines.map((line, i) =>
            line ? (
              <MyText
                key={i}
                fontSize={LINE_FONT_SIZE}
                weight="700"
                color={themeColors.dark.onSurface}
                style={{ lineHeight: LINE_HEIGHT }}
              >
                {line}
              </MyText>
            ) : (
              <View key={i} style={{ height: STANZA_GAP }} />
            )
          )}
        </ScrollView>
        <LinearGradient
          pointerEvents="none"
          colors={[BG, BG_TRANSPARENT]}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: EDGE_FADE_HEIGHT,
          }}
        />
        <LinearGradient
          pointerEvents="none"
          colors={[BG_TRANSPARENT, BG]}
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: EDGE_FADE_HEIGHT,
          }}
        />
      </View>
    );
  } else if (data === null) {
    body = (
      <CenteredMessage>
        <MessageText>No lyrics for this one. Just vibe. 🎶</MessageText>
      </CenteredMessage>
    );
  } else if (isOffline) {
    body = (
      <CenteredMessage>
        <MessageText>Lyrics need internet. The music doesn't. 🎧</MessageText>
      </CenteredMessage>
    );
  } else if (isError) {
    body = (
      <CenteredMessage>
        <MessageText>Couldn't load lyrics</MessageText>
        <Pressable
          onPress={() => void refetch()}
          disabled={isRefetching}
          accessibilityRole="button"
          accessibilityLabel="Retry loading lyrics"
          style={({ pressed }) => ({
            paddingHorizontal: scale(18),
            paddingVertical: verticalScale(8),
            borderRadius: moderateScale(20),
            borderWidth: 1,
            borderColor: themeColors.dark.accent,
            opacity: pressed || isRefetching ? 0.6 : 1,
          })}
        >
          <MyText
            fontSize={moderateScale(13)}
            weight="700"
            color={themeColors.dark.accent}
          >
            {isRefetching ? "Retrying…" : "Retry"}
          </MyText>
        </Pressable>
      </CenteredMessage>
    );
  } else if (isPending) {
    body = <LyricsSkeleton />;
  }

  return (
    <YStack
      flex={1}
      gap={verticalScale(8)}
      style={{ alignSelf: "stretch", minHeight: 0 }}
    >
      <CompactTrackRow track={track} />
      {body}
    </YStack>
  );
}

export default memo(LyricsPanel);
