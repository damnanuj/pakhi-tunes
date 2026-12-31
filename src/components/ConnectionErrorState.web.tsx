import type { ConnectionErrorStateProps } from "./ConnectionErrorState";
// @ts-expect-error: the ending picks the app's own file instead of this one
import AppConnectionErrorState from "./ConnectionErrorState.tsx";

/** The web has no downloads, so there is nothing to go to when a page fails. */
export default function ConnectionErrorState(props: ConnectionErrorStateProps) {
  return <AppConnectionErrorState {...props} showDownloadsCta={false} />;
}
