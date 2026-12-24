import { ScrollView, View } from "react-native";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { DECK_DEPTH, DECK_RADIUS, DECK_STEP } from "../components/PlaylistDeckCard";

// → the cards behind fade out the further back they sit, like the real deck
const BACK_OPACITY = [0.55, 0.3];
const PILL_HEIGHT = verticalScale(12) * 2 + moderateScale(16);
const PILL_WIDTHS = [scale(56), scale(82), scale(96), scale(88), scale(90), scale(98)];

/** One stacked-deck card while loading: same size and offsets as PlaylistDeckCard. */
export function PlaylistDeckSkeleton({ coverSize }: { coverSize: number }) {
  const deckSize = coverSize + DECK_STEP * DECK_DEPTH;

  return (
    <View style={{ width: deckSize }}>
      <View style={{ width: deckSize, height: deckSize }}>
        {Array.from({ length: DECK_DEPTH }, (_, i) => DECK_DEPTH - i).map((depth) => (
          <View
            key={depth}
            style={{
              position: "absolute",
              top: DECK_STEP * (DECK_DEPTH - depth),
              left: DECK_STEP * depth,
              opacity: BACK_OPACITY[depth - 1],
            }}
          >
            <SkeletonPlaceholder width={coverSize} height={coverSize} borderRadius={DECK_RADIUS} />
          </View>
        ))}
        <View style={{ position: "absolute", top: DECK_STEP * DECK_DEPTH, left: 0 }}>
          <SkeletonPlaceholder width={coverSize} height={coverSize} borderRadius={DECK_RADIUS} />
        </View>
      </View>
      {/* → "42 songs · Punjabi" */}
      <SkeletonPlaceholder
        width={coverSize * 0.62}
        height={moderateScale(12)}
        borderRadius={moderateScale(4)}
        style={{ marginTop: verticalScale(10) }}
      />
    </View>
  );
}

/** The language tabs while the first load runs. */
export function TrendingTabsSkeleton() {
  return (
    <ScrollView
      horizontal
      scrollEnabled={false}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: scale(20), gap: scale(8) }}
    >
      {PILL_WIDTHS.map((width, i) => (
        <SkeletonPlaceholder key={i} width={width} height={PILL_HEIGHT} borderRadius={moderateScale(12)} />
      ))}
    </ScrollView>
  );
}
