import { Dimensions } from "react-native";

/**
 * Until the desktop design is built, wide screens show the phone design in a
 * centred column. Must load before anything that reads the screen size.
 */
const PHONE_MAX_WIDTH = 480;

type Size = ReturnType<typeof Dimensions.get>;

const fit = (size: Size): Size => ({ ...size, width: Math.min(size.width, PHONE_MAX_WIDTH) });

if (typeof document !== "undefined") {
  const { get, addEventListener } = Dimensions;

  Dimensions.get = (name) => fit(get.call(Dimensions, name));
  Dimensions.addEventListener = (type, handler) =>
    addEventListener.call(Dimensions, type, ({ window, screen }) =>
      handler({ window: fit(window), screen: fit(screen) })
    );

  // → the transform keeps popups and other fixed layers inside the column
  const style = document.createElement("style");
  style.textContent = `
    html { background: #000; }
    body { max-width: ${PHONE_MAX_WIDTH}px; margin: 0 auto; transform: translateZ(0); overflow: hidden; }
  `;
  document.head.append(style);
}
