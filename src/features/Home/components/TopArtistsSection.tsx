import { ScrollView, Image, Pressable } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { XStack, YStack } from "tamagui";
import {
  scale,
  verticalScale,
  moderateScale,
} from "src/utils/functions/dimensions";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import TopArtistsSectionSkeleton from "src/features/Home/skeletons/TopArtistsSectionSkeleton";
import { useHomeLanguages } from "src/features/Taste/store/tasteStore";
import { getTopArtistsHomeQueryOptions } from "../queries/homeCatalogQuery";

const ARTIST_SIZE = moderateScale(72);
export default function TopArtistsSection() {
  const router = useRouter();
  const languages = useHomeLanguages();
  const { data, isPending, isLoading, isError } = useQuery(
    getTopArtistsHomeQueryOptions(languages)
  );

  const artists = data?.data?.results ?? [];

  if ((isPending || isLoading) && !data) {
    return <TopArtistsSectionSkeleton />;
  }

  if (isError && !data) {
    return null;
  }

  if (artists.length === 0) {
    return null;
  }

  return (
    <YStack px={scale(20)}>
      <XStack justify="space-between" items="center" mb={verticalScale(16)}>
        <MyText
          fontSize={moderateScale(18)}
          fontWeight="600"
          color={themeColors.dark.onSurface}
        >
          Top Artists
        </MyText>
        <Pressable onPress={() => router.push("/home/top-artists" as never)}>
          <MyText fontSize={moderateScale(14)} color={themeColors.dark.accent}>
            See All
          </MyText>
        </Pressable>
      </XStack>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: scale(16) }}
      >
        {artists.map((artist) => (
          <Pressable
            key={artist.id}
            onPress={() =>
              router.push({
                pathname: "/home/top-artists/[id]",
                // → language top artists have no encrypted id; the plain id works too
                params: { id: artist.encrypted_id || artist.id, name: artist.name },
              })
            }
          >
            <YStack
              items="center"
              style={{ maxWidth: ARTIST_SIZE + scale(8) }}
            >
            <Image
              source={{ uri: artist.image }}
              style={{
                width: ARTIST_SIZE,
                height: ARTIST_SIZE,
                borderRadius: ARTIST_SIZE / 2,
              }}
              resizeMode="cover"
            />
            <MyText
              fontSize={moderateScale(12)}
              fontWeight="500"
              color={themeColors.dark.onSurface}
              numberOfLines={1}
              mt={verticalScale(8)}
              textAlign="center"
            >
              {artist.name}
            </MyText>
          </YStack>
          </Pressable>
        ))}
      </ScrollView>
    </YStack>
  );
}
