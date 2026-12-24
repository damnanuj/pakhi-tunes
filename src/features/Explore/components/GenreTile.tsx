import { memo, useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import MyText from "src/components/MyText";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import { moderateScale } from "src/utils/functions/dimensions";
import { getGenreCardImageUrl } from "src/utils/constants/genreCardImages";
import type { StaticGenre } from "src/utils/constants/genres";

const PHOTO = moderateScale(74);
const PHOTO_RADIUS = moderateScale(9);

type GenreTileProps = {
  genre: StaticGenre;
  width: number;
  height: number;
  onPress: (genre: StaticGenre) => void;
};

/** Search page genre: its own colour, the name, and its photo as a tilted stack in the corner. */
function GenreTile({ genre, width, height, onPress }: GenreTileProps) {
  const [isLoading, setIsLoading] = useState(true);
  const source = { uri: getGenreCardImageUrl(genre.slug) };

  return (
    <Pressable
      onPress={() => onPress(genre)}
      accessibilityRole="button"
      accessibilityLabel={genre.name}
      style={({ pressed }) => ({
        width,
        height,
        borderRadius: moderateScale(14),
        overflow: "hidden",
        backgroundColor: genre.color,
        opacity: pressed ? 0.88 : 1,
      })}
    >
      {/* → the same photo twice: a faded one peeks out behind the front one */}
      <View style={[styles.photo, styles.back]}>
        <Image source={source} style={styles.image} resizeMode="cover" />
      </View>
      <View style={[styles.photo, styles.front, { backgroundColor: genre.color }]}>
        {isLoading ? (
          <SkeletonPlaceholder width={PHOTO} height={PHOTO} borderRadius={PHOTO_RADIUS} style={styles.pulse} />
        ) : null}
        {/* → onLoadEnd also runs when the photo can't be loaded, so it never pulses forever */}
        <Image source={source} style={styles.image} resizeMode="cover" onLoadEnd={() => setIsLoading(false)} />
      </View>

      <MyText
        fontSize={moderateScale(15)}
        weight="800"
        color="#FFFFFF"
        numberOfLines={2}
        style={{
          position: "absolute",
          left: moderateScale(12),
          top: moderateScale(10),
          width: width * 0.62,
          lineHeight: moderateScale(20),
        }}
      >
        {genre.name}
      </MyText>
    </Pressable>
  );
}

export default memo(GenreTile);

const styles = StyleSheet.create({
  photo: { position: "absolute", width: PHOTO, height: PHOTO, borderRadius: PHOTO_RADIUS },
  back: { right: moderateScale(20), bottom: -moderateScale(14), opacity: 0.45, transform: [{ rotate: "-4deg" }] },
  front: {
    right: -moderateScale(10),
    bottom: -moderateScale(10),
    transform: [{ rotate: "16deg" }],
    elevation: 6,
    shadowColor: "#000000",
    shadowOpacity: 0.4,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  image: { width: PHOTO, height: PHOTO, borderRadius: PHOTO_RADIUS },
  pulse: { position: "absolute", left: 0, top: 0 },
});
