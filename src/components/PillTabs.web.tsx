import type { ComponentProps } from "react";
// @ts-expect-error: the ending picks the app's own file instead of this one
import AppPillTabs from "./PillTabs.tsx";

export type { PillTabItem } from "./PillTabs.tsx";

/** The web has no downloads, so that tab is left out of the library. */
export default function PillTabs({ tabs, ...props }: ComponentProps<typeof AppPillTabs>) {
  return <AppPillTabs {...props} tabs={tabs.filter((tab) => tab.id !== "downloads")} />;
}
