import { useCallback } from "react";
import { ScrollView } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { moderateScale, scale, SCREEN_WIDTH } from "src/utils/functions/dimensions";
import GenreCard from "src/features/Genres/components/GenreCard";
import type { GenreLink } from "src/utils/constants/genres";
import { getGenresHomeQueryOptions } from "../queries/homeCatalogQuery";
import FeaturedCardsSkeleton from "../skeletons/FeaturedCardsSkeleton";

const CARD_WIDTH = (SCREEN_WIDTH - scale(20) * 3) / 2;
const CARD_HEIGHT = moderateScale(180);

export default function FeaturedCards() {
  const router = useRouter();
  const { data, isPending, isLoading, isError } = useQuery(
    getGenresHomeQueryOptions()
  );

  const openGenre = useCallback(
    ({ slug, name }: GenreLink) => {
      router.push({ pathname: "/home/genres/[slug]", params: { slug, name } });
    },
    [router]
  );

  const genres = data?.data ?? [];

  if ((isPending || isLoading) && !data) {
    return <FeaturedCardsSkeleton />;
  }

  if (isError && !data) {
    return null;
  }

  if (genres.length === 0) {
    return null;
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: scale(20),
        gap: scale(12),
        flexDirection: "row",
      }}
    >
      {genres.map((genre) => (
        <GenreCard key={genre.slug} genre={genre} width={CARD_WIDTH} height={CARD_HEIGHT} onPress={openGenre} />
      ))}
    </ScrollView>
  );
}
