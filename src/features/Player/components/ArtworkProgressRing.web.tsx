import { useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import { View } from "react-native";
// @ts-expect-error: the ending picks the app's own file instead of this one
import AppArtworkProgressRing from "./ArtworkProgressRing.tsx";

const SMALLEST_SIZE = 96;

/**
 * Browser bars leave less height than the app has, so the artwork gives up
 * its size first and the player's bottom row always stays on screen.
 */
export default function ArtworkProgressRing({
  size,
  ...props
}: ComponentProps<typeof AppArtworkProgressRing>) {
  const ref = useRef<View>(null);
  const [fittedSize, setFittedSize] = useState(size);

  useLayoutEffect(() => {
    // → artwork block → the player's column, whose last row is pushed to the bottom
    const ring = ref.current as unknown as HTMLElement | null;
    const column = ring?.parentElement?.parentElement;
    const lastRow = column?.lastElementChild;
    if (!ring || !column || !lastRow) return;

    const fit = () => {
      const overflow = lastRow.getBoundingClientRect().bottom - column.getBoundingClientRect().bottom;
      const spare = parseFloat(getComputedStyle(lastRow).marginTop) || 0;
      const room = Math.floor(ring.offsetHeight + spare - Math.max(0, overflow));
      setFittedSize(Math.max(SMALLEST_SIZE, Math.min(size, room)));
    };

    fit();
    // → browser bars sliding in or out, rotation, banners
    const observer = new ResizeObserver(fit);
    observer.observe(column);
    for (const child of Array.from(column.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [size]);

  return (
    <View ref={ref}>
      <AppArtworkProgressRing {...props} size={fittedSize} />
    </View>
  );
}
