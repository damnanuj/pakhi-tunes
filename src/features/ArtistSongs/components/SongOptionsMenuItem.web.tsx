import type { ComponentProps } from "react";
// @ts-expect-error: the ending picks the app's own file instead of this one
import AppSongOptionsMenuItem from "./SongOptionsMenuItem.tsx";

/** The web has no downloads, so that row is left out of the song menu. */
export default function SongOptionsMenuItem(
  props: ComponentProps<typeof AppSongOptionsMenuItem>
) {
  if (props.label === "Add to downloads") return null;
  return <AppSongOptionsMenuItem {...props} />;
}
