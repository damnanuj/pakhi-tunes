import type { ReactNode } from "react";
import IntroSlide from "./IntroSlide";
import MinutesSlide from "./MinutesSlide";
import FirstSongSlide from "./FirstSongSlide";
import TopArtistSlide from "./TopArtistSlide";
import TopSongsSlide from "./TopSongsSlide";
import ReplaySlide from "./ReplaySlide";
import DiscoverySlide from "./DiscoverySlide";
import PersonalitySlide from "./PersonalitySlide";
import FinaleSlide from "./FinaleSlide";
import JustGotHereSlide from "./JustGotHereSlide";
import type { RecapData } from "../types/recap.types";
import { FINALE_ACTIONS_HEIGHT } from "./constants";
import { getPersonality } from "../utils/recapPersonality";

export type SlideActions = {
  onReplay: () => void;
};

export type RecapSlide = {
  key: string;
  render: (actions: SlideActions) => ReactNode;
  /** Space at the bottom kept free of story tap zones (for the slide's own buttons). */
  bottomInset?: number;
};

/**
 * Turns a recap into the ordered list of slides to show.
 * Slides without data are left out, and light listeners get a short version.
 */
export function buildRecapSlides(data: RecapData): RecapSlide[] {
  const intro: RecapSlide = {
    key: "intro",
    render: () => (
      <IntroSlide firstName={data.firstName} year={data.year} />
    ),
  };

  if (!data.hasEnoughData) {
    return [
      intro,
      {
        key: "justGotHere",
        render: () => (
          <JustGotHereSlide year={data.year} totalMinutes={data.totalMinutes} />
        ),
      },
    ];
  }

  const personality = getPersonality(data);
  const { firstSong, mostReplayed } = data;
  const slides: RecapSlide[] = [
    intro,
    {
      key: "minutes",
      render: () => (
        <MinutesSlide year={data.year} totalMinutes={data.totalMinutes} />
      ),
    },
  ];

  if (firstSong) {
    slides.push({
      key: "firstSong",
      render: () => (
        <FirstSongSlide
          title={firstSong.title}
          artist={firstSong.artist}
          artworkUrl={firstSong.artworkUrl}
          firstPlayedAt={firstSong.firstPlayedAt}
        />
      ),
    });
  }
  if (data.topArtists.length) {
    slides.push({
      key: "topArtist",
      render: () => (
        <TopArtistSlide
          artists={data.topArtists}
          totalMinutes={data.totalMinutes}
          topSongs={data.topSongs}
        />
      ),
    });
  }
  if (data.topSongs.length) {
    slides.push({
      key: "topSongs",
      render: () => <TopSongsSlide songs={data.topSongs} />,
    });
  }
  if (mostReplayed) {
    slides.push({
      key: "replay",
      render: () => (
        <ReplaySlide
          title={mostReplayed.title}
          artist={mostReplayed.artist}
          artworkUrl={mostReplayed.artworkUrl}
          playCount={mostReplayed.playCount}
        />
      ),
    });
  }

  slides.push(
    {
      key: "discovery",
      render: () => (
        <DiscoverySlide
          year={data.year}
          uniqueSongs={data.uniqueSongs}
          uniqueArtists={data.uniqueArtists}
          languages={data.languages}
        />
      ),
    },
    {
      key: "personality",
      render: () => <PersonalitySlide personality={personality} />,
    },
    {
      key: "finale",
      bottomInset: FINALE_ACTIONS_HEIGHT,
      render: (actions) => (
        <FinaleSlide
          year={data.year}
          totalMinutes={data.totalMinutes}
          topArtist={data.topArtists[0]?.name}
          topSong={data.topSongs[0]?.title}
          personalityName={personality.name}
          personalityEmoji={personality.emoji}
          onReplay={actions.onReplay}
        />
      ),
    }
  );

  return slides;
}
