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
  /** Setup done or not, per listener ("user:<id>" / "guest"); missing → the server hasn't said yet. */
  completedFor: Record<string, boolean>;
  /** Home languages per listener; missing → default Home. Persisted so Home opens in the right language. */
  homeLanguagesFor: Record<string, string[]>;
  /** Picks while the user walks through the 4 steps. Not persisted. */
  draft: TastePicks;
  setCompleted: (listener: string, completed: boolean) => void;
  setHomeLanguages: (listener: string, languages: string[] | null) => void;
  /** → the account left this phone */
  forget: (listener: string) => void;
  startDraft: (picks?: TastePicks) => void;
  toggleLanguage: (slug: string) => void;
  togglePick: (field: PickListField, pick: TastePick) => void;
  toggleGenre: (slug: string) => void;
};

const toggle = <T,>(list: T[], item: T, same: (a: T) => boolean) =>
  list.some(same) ? list.filter((x) => !same(x)) : [...list, item];

/** → version 0 only listed the listeners who had finished */
type SavedV0 = { completedFor?: string[]; homeLanguagesFor?: Record<string, string[]> };

/** Turns true once the saved taste was read (or could not be), see `useIsTasteLoaded`. */
const useTasteLoadedStore = create<{ isLoaded: boolean }>()(() => ({ isLoaded: false }));

export const useTasteStore = create<TasteState>()(
  persist(
    (set, get) => ({
      completedFor: {},
      homeLanguagesFor: {},
      draft: EMPTY_DRAFT,
      // → both return early when nothing changed: every `set` writes to the phone's storage
      setCompleted: (listener, completed) => {
        const { completedFor } = get();
        if (completedFor[listener] === completed) return;
        set({ completedFor: { ...completedFor, [listener]: completed } });
      },
      setHomeLanguages: (listener, languages) => {
        const { [listener]: current, ...others } = get().homeLanguagesFor;
        if ((current?.join(",") ?? "") === (languages?.join(",") ?? "")) return;
        set({ homeLanguagesFor: languages?.length ? { ...others, [listener]: languages } : others });
      },
      forget: (listener) => {
        const { [listener]: _completed, ...completedFor } = get().completedFor;
        const { [listener]: _languages, ...homeLanguagesFor } = get().homeLanguagesFor;
        set({ completedFor, homeLanguagesFor, draft: EMPTY_DRAFT });
      },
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
      version: 1,
      migrate: (saved, version) => {
        if (version >= 1) return saved as TasteState;
        const { completedFor = [], homeLanguagesFor = {} } = (saved ?? {}) as SavedV0;
        return {
          completedFor: Object.fromEntries(completedFor.map((listener) => [listener, true])),
          homeLanguagesFor,
        } as TasteState;
      },
      // → also runs when reading failed, so Home never waits forever
      onRehydrateStorage: () => () => useTasteLoadedStore.setState({ isLoaded: true }),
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

/** → languages for Home (first one leads), or null for the default Home */
export function useHomeLanguages(): string[] | null {
  const listener = useTasteListener();
  return useTasteStore((state) => state.homeLanguagesFor[listener] ?? null);
}

/** → true once the saved taste is in memory: before that, "not done" and "Hindi" are only guesses */
export function useIsTasteLoaded() {
  return useTasteLoadedStore((state) => state.isLoaded);
}

/** → setup done? undefined = this phone doesn't know yet */
export function useIsTasteCompleted(): boolean | undefined {
  const listener = useTasteListener();
  return useTasteStore((state) => state.completedFor[listener]);
}
