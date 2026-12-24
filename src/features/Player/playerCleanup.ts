type PlayerCleanup = () => Promise<void>;

let playerCleanup: PlayerCleanup | null = null;

/**
 * PlayerContext owns the native player, so it registers its teardown here
 * instead of every caller needing the player context.
 */
export function setPlayerCleanup(cleanup: PlayerCleanup | null) {
  playerCleanup = cleanup;
}

/** → stops the music and empties the player and its queue */
export async function stopPlayer() {
  await playerCleanup?.();
}
