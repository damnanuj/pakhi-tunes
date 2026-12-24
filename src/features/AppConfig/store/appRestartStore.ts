import { create } from "zustand";

/**
 * → "stopping": music is being stopped, the app is still on screen
 * → "closing": every screen is gone, only "Restarting…" shows
 * → "closed": nothing is rendered any more, safe to reload
 */
export type AppRestartPhase = "idle" | "stopping" | "closing" | "closed";

type AppRestartState = {
  phase: AppRestartPhase;
  /** The last restart didn't happen, the app was brought back. */
  hasFailed: boolean;
};

export const useAppRestartStore = create<AppRestartState>()(() => ({
  phase: "idle",
  hasFailed: false,
}));
