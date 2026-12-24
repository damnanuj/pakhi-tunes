import { Image, View } from "react-native";
import { Plus } from "@tamagui/lucide-icons";
import { XStack } from "tamagui";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";

const FACE = moderateScale(32);
// → each face slides this far under the previous one
const OVERLAP = moderateScale(10);
const RING = 2;
const RINGED = FACE + RING * 2;
export const DNA_FACE_COUNT = 5;

type Props = {
  /** Artist pictures; empty → plain circles that keep the pile's shape */
  images: string[];
  /** Pulse the circles while the pictures load */
  loading?: boolean;
};

/** The pile of artist faces on the Music DNA card, ending in a yellow plus. */
export default function DnaFacePile({ images, loading = false }: Props) {
  const { accent, onAccent, surface, surfaceSecondary } = themeColors.dark;
  const faces: (string | null)[] = images.length ? images : Array(DNA_FACE_COUNT).fill(null);

  // → a ring in the card colour separates the overlapping circles
  const ringStyle = (index: number) => ({
    width: RINGED,
    height: RINGED,
    borderRadius: RINGED / 2,
    marginLeft: index === 0 ? 0 : -OVERLAP,
    backgroundColor: surface,
    padding: RING,
    zIndex: DNA_FACE_COUNT + 1 - index,
  });
  const circle = { width: FACE, height: FACE, borderRadius: FACE / 2, overflow: "hidden" } as const;

  return (
    <XStack items="center">
      {faces.map((uri, index) => (
        <View key={index} style={ringStyle(index)}>
          <View style={{ ...circle, backgroundColor: surfaceSecondary }}>
            {uri ? (
              <Image source={{ uri }} style={{ width: FACE, height: FACE }} resizeMode="cover" />
            ) : loading ? (
              // → the card itself is `surface`, so the pulse needs a lighter base to show
              <SkeletonPlaceholder width={FACE} height={FACE} style={{ backgroundColor: themeColors.dark.borderSecondary }} />
            ) : null}
          </View>
        </View>
      ))}
      {/* → "…and you pick the rest" */}
      <View style={ringStyle(faces.length)}>
        <View style={{ ...circle, backgroundColor: accent, alignItems: "center", justifyContent: "center" }}>
          <Plus size={moderateScale(16)} color={onAccent} />
        </View>
      </View>
    </XStack>
  );
}
