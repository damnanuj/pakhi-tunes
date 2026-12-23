import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useAuthStore } from "src/features/auth/store/authStore";
import type { TastePick, TastePicks } from "../types/taste.types";

const STORAGE_KEY = "taste-setup";

const EMPTY_DRAFT: TastePicks = {
  languages: ["hindi"],
  artists: [],
  albums: [],
  playlists: [],
  genres: [],
};

type PickListField = "artists" | "albums" | "playlists";

type TasteState = {
  /** Listener keys ("user:<id>" / "guest") that finished the setup → hides the Home card fast. */
  completedFor: string[];
  /** Home languages per listener; missing → default Home. Persisted so Home opens in the right language. */
  homeLanguagesFor: Record<string, string[]>;
  /** Picks while the user walks through the 4 steps. Not persisted. */
  draft: TastePicks;
  setCompleted: (listener: string, completed: boolean) => void;
  setHomeLanguages: (listener: string, languages: string[] | null) => void;
  startDraft: (picks?: TastePicks) => void;
  toggleLanguage: (slug: string) => void;
  togglePick: (field: PickListField, pick: TastePick) => void;
  toggleGenre: (slug: string) => void;
};

const toggle = <T,>(list: T[], item: T, same: (a: T) => boolean) =>
  list.some(same) ? list.filter((x) => !same(x)) : [...list, item];

export const useTasteStore = create<TasteState>()(
  persist(
    (set) => ({
      completedFor: [],
      homeLanguagesFor: {},
      draft: EMPTY_DRAFT,
      setCompleted: (listener, completed) =>
        set((state) => {
          const others = state.completedFor.filter((key) => key !== listener);
          return { completedFor: completed ? [...others, listener] : others };
        }),
      setHomeLanguages: (listener, languages) =>
        set((state) => {
          const current = state.homeLanguagesFor[listener];
          if ((current?.join(",") ?? "") === (languages?.join(",") ?? "")) return state;
          const { [listener]: _old, ...others } = state.homeLanguagesFor;
          return {
            homeLanguagesFor: languages?.length ? { ...others, [listener]: languages } : others,
          };
        }),
      // → editing starts from the saved picks, a first run from Hindi only
      startDraft: (picks) =>
        set({
          draft: picks?.languages?.length ? { ...EMPTY_DRAFT, ...picks } : EMPTY_DRAFT,
        }),
      toggleLanguage: (slug) =>
        set((state) => ({
          draft: {
            ...state.draft,
            languages: toggle(state.draft.languages, slug, (x) => x === slug),
          },
        })),
      togglePick: (field, pick) =>
        set((state) => ({
          draft: {
            ...state.draft,
            [field]: toggle(state.draft[field], pick, (x) => x.id === pick.id),
          },
        })),
      toggleGenre: (slug) =>
        set((state) => ({
          draft: {
            ...state.draft,
            genres: toggle(state.draft.genres, slug, (x) => x === slug),
          },
        })),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        completedFor: state.completedFor,
        homeLanguagesFor: state.homeLanguagesFor,
      }),
    }
  )
);

/** → "user:<id>" when signed in, else "guest" */
export function useTasteListener() {
  return useAuthStore((state) => (state.user?.id ? `user:${state.user.id}` : "guest"));
}

/** → languages for Home / Explore (first one leads), or null for the default Home */
export function useHomeLanguages(): string[] | null {
  const listener = useTasteListener();
  return useTasteStore((state) => state.homeLanguagesFor[listener] ?? null);
}

export function useIsTasteCompleted() {
  const listener = useTasteListener();
  return useTasteStore((state) => state.completedFor.includes(listener));
}
