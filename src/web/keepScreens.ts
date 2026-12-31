import { useEffect } from "react";
import { useNavigationContainerRef } from "expo-router";

type Route = { name: string; key?: string; params?: object; state?: State };
type State = { routes: Route[] };

/** Album pages and the like are the same screen only for the same album. */
const isSameScreen = (a: Route, b: Route) =>
  a.name === b.name &&
  (!a.name.includes("[") || JSON.stringify(a.params) === JSON.stringify(b.params));

/** Gives the screens of `next` that are open already their current keys, so they stay. */
function keepOpenScreens(next: State, current: State | undefined, isRoot = false): State {
  return {
    ...next,
    routes: next.routes.map((route) => {
      const open = current?.routes.find((other) =>
        route.key && !isRoot ? other.key === route.key : isSameScreen(route, other)
      );
      if (!open) return route;
      return {
        ...route,
        key: open.key,
        ...(route.state && { state: keepOpenScreens(route.state, open.state) }),
      };
    }),
  };
}

/**
 * After a refresh the router doesn't know the earlier pages, so the browser's
 * back and forward buttons would build the whole app again and stop the music.
 */
export function useKeepScreens() {
  const ref = useNavigationContainerRef();

  useEffect(() => {
    const navigation = ref.current;
    if (!navigation) return;
    const { resetRoot } = navigation;
    navigation.resetRoot = (state) =>
      resetRoot(
        state && (keepOpenScreens(state as State, navigation.getRootState() as State, true) as typeof state)
      );
    return () => {
      navigation.resetRoot = resetRoot;
    };
  }, [ref]);
}
