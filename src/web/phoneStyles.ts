/**
 * Tamagui passes `style` to the browser as it is, and the browser drops what
 * only phones know: paddingHorizontal, marginVertical, a list of transforms.
 * This writes them the browser's way on every HTML element, so spacing matches
 * the mobile app. Must load before any component.
 */

type Style = Record<string, unknown>;

const SIDES: Record<string, [string, string]> = {
  paddingHorizontal: ["paddingLeft", "paddingRight"],
  paddingVertical: ["paddingTop", "paddingBottom"],
  marginHorizontal: ["marginLeft", "marginRight"],
  marginVertical: ["marginTop", "marginBottom"],
};

/** Transforms without pixels. */
const PLAIN_TRANSFORMS = /^(scale|rotate|skew)/;

function transformToCss(list: Style[]) {
  return list
    .flatMap((entry) => Object.entries(entry))
    .map(([name, value]) => {
      const unit = typeof value === "number" && !PLAIN_TRANSFORMS.test(name) ? "px" : "";
      return `${name}(${value}${unit})`;
    })
    .join(" ");
}

/** The mini player's artwork: as wide as its row is high, which browsers count as no width. */
const MINI_ARTWORK_WIDTH = 58;

const isMiniArtwork = (style: Style) =>
  style.alignSelf === "stretch" && style.aspectRatio === 1 && style.width == null;

function toBrowserStyle(style: Style) {
  const hasSides = Object.keys(SIDES).some((key) => key in style);
  if (isMiniArtwork(style)) return { ...style, width: MINI_ARTWORK_WIDTH };
  if (!hasSides && !Array.isArray(style.transform)) return style;

  const result: Style = { ...style };
  for (const [key, sides] of Object.entries(SIDES)) {
    if (!(key in result)) continue;
    // → an exact side, like paddingLeft, wins as it does on phones
    for (const side of sides) result[side] ??= result[key];
    delete result[key];
  }
  if (Array.isArray(result.transform)) result.transform = transformToCss(result.transform);
  return result;
}

function fixProps<P>(type: unknown, props: P): P {
  if (typeof type !== "string") return props;
  const style = (props as { style?: unknown } | null)?.style;
  if (!style || typeof style !== "object" || Array.isArray(style)) return props;
  const fixed = toBrowserStyle(style as Style);
  return fixed === style ? props : { ...props, style: fixed };
}

type CreateElement = (type: unknown, props: unknown, ...rest: unknown[]) => unknown;

function patch(target: Record<string, unknown>, name: string) {
  const original = target[name] as CreateElement | undefined;
  if (typeof original !== "function") return;
  target[name] = (type: unknown, props: unknown, ...rest: unknown[]) =>
    original(type, fixProps(type, props), ...rest);
}

// → require gives the shared module itself, which is what every component uses
patch(require("react"), "createElement");
patch(require("react/jsx-runtime"), "jsx");
patch(require("react/jsx-runtime"), "jsxs");
patch(require("react/jsx-dev-runtime"), "jsxDEV");

// → browsers centre the text inside buttons, and select text on a long press; phones don't
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.textContent = `
    button { text-align: start; }
    body { -webkit-user-select: none; user-select: none; }
    input, textarea { -webkit-user-select: text; user-select: text; }
  `;
  document.head.append(style);
}

export {};
