import { memo, useState } from "react";
import { Image, Pressable, View } from "react-native";
import MyText from "src/components/MyText";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import { getGenreCardImageUrl } from "src/utils/constants/genreCardImages";
import type { GenreLink } from "src/utils/constants/genres";

type GenreCardProps = {
  genre: GenreLink;
  width: number;
  height: number;
  onPress: (genre: GenreLink) => void;
};

/** Home genre card: the photo with its name. Pulses until the photo is there; without one the name still shows. */
function GenreCard({ genre, width, height, onPress }: GenreCardProps) {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <Pressable
      onPress={() => onPress(genre)}
      accessibilityRole="button"
      accessibilityLabel={genre.name}
      style={({ pressed }) => ({
        width,
        height,
        borderRadius: moderateScale(16),
        overflow: "hidden",
        backgroundColor: themeColors.dark.surface,
        opacity: pressed ? 0.88 : 1,
      })}
    >
      {isLoading ? (
        <SkeletonPlaceholder width={width} height={height} style={{ position: "absolute", left: 0, top: 0 }} />
      ) : null}
      <Image
        source={{ uri: getGenreCardImageUrl(genre.slug) }}
        style={{ width, height }}
        resizeMode="cover"
        // → also called when the photo can't be loaded, so the card never pulses forever
        onLoadEnd={() => setIsLoading(false)}
      />
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          paddingHorizontal: moderateScale(12),
          paddingVertical: moderateScale(16),
          backgroundColor: "rgba(0,0,0,0.5)",
        }}
      >
        <MyText
          fontSize={moderateScale(20)}
          fontWeight="700"
          color={themeColors.dark.onSurface}
          numberOfLines={2}
        >
          {genre.name}
        </MyText>
      </View>
    </Pressable>
  );
}

export default memo(GenreCard);
