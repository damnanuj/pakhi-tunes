import type { ComponentProps } from "react";
// @ts-expect-error: the ending picks the app's own file instead of this one
import AppProfileMenuItem from "./ProfileMenuItem.tsx";

/** The web has no downloads, so that row is left out of the profile. */
export default function ProfileMenuItem(props: ComponentProps<typeof AppProfileMenuItem>) {
  if (props.label === "Downloads") return null;
  return <AppProfileMenuItem {...props} />;
}
