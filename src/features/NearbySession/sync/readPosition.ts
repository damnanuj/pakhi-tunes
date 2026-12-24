import TrackPlayer from "react-native-track-player";

/** Where the player is, and the phone time at which that was true. */
export async function readPosition() {
  const askedAt = Date.now();
  const { position } = await TrackPlayer.getProgress();
  const answeredAt = Date.now();
  return {
    positionMs: Math.round(position * 1000),
    at: (askedAt + answeredAt) / 2,
    /** How long the player took to answer; a slow answer is not exact. */
    tookMs: answeredAt - askedAt,
  };
}
