import { memo, useCallback } from "react";
import { ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, SCREEN_WIDTH, verticalScale } from "src/utils/functions/dimensions";
import { useScrollBottomInset } from "src/hooks";
import GenreCard from "src/features/Genres/components/GenreCard";
import { GENRES, type GenreLink } from "src/utils/constants/genres";
import RecentSearchesSection from "./RecentSearchesSection";

const COLUMNS = 3;
const SIDE = scale(20);
const GAP = scale(10);
// → whole numbers, so the third card never wraps to the next line because of rounding
const CARD_WIDTH = Math.floor((SCREEN_WIDTH - SIDE * 2 - GAP * (COLUMNS - 1)) / COLUMNS);
const CARD_HEIGHT = moderateScale(130);

/** Search page before typing: recent searches and all genres, three in a row. Nothing here needs a request. */
function ExploreGenres({ onSelectRecentSearch }: { onSelectRecentSearch: (term: string) => void }) {
  const router = useRouter();
  const scrollBottomPadding = useScrollBottomInset({ includeTabBar: true, extra: verticalScale(20) });

  const openGenre = useCallback(
    ({ slug, name }: GenreLink) => {
      // → opens inside the Search tab, so Back returns here
      router.push({ pathname: "/explore/genres/[slug]", params: { slug, name } } as never);
    },
    [router]
  );

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingTop: verticalScale(6), paddingBottom: scrollBottomPadding }}
    >
      <RecentSearchesSection onSelect={onSelectRecentSearch} />
      <MyText
        fontSize={moderateScale(18)}
        fontWeight="600"
        color={themeColors.dark.onSurface}
        px={SIDE}
        mb={verticalScale(12)}
      >
        Browse genres
      </MyText>
      <View style={{ flexDirection: "row", flexWrap: "wrap", paddingHorizontal: SIDE, gap: GAP }}>
        {GENRES.map((genre) => (
          <GenreCard
            key={genre.slug}
            genre={genre}
            width={CARD_WIDTH}
            height={CARD_HEIGHT}
            compact
            onPress={openGenre}
          />
        ))}
      </View>
    </ScrollView>
  );
}

export default memo(ExploreGenres);
