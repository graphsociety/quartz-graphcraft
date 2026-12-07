// Standalone SVG files carry their own fills, <style> block, and paper rect. These helpers strip
// that chrome so inlined copies pick up page tokens and the scoped rules in home.scss.

const PLATE_CLASSES = new Set(["m", "c", "n", "h", "draw", "fade"]);

const stripSize = (svg: string, attrs: string) =>
  svg.replace(
    /<svg\b([^>]*)>/,
    (_, rest: string) => `<svg${rest.replace(/\s(width|height)="[^"]*"/g, "")} ${attrs}>`,
  );

/** Strip a construction sheet's standalone chrome: scoped classes, no embedded CSS, transparent paper. */
function inlineSheet(raw: string, attrs: string): string {
  const svg = raw
    .replace(/<style>[\s\S]*?<\/style>/, "")
    .replace(/<rect\b[^>]*fill="#f1f0ec"[^>]*\/>/i, "")
    .replace(
      /class="([^"]*)"/g,
      (_, cls: string) =>
        `class="${cls
          .split(/\s+/)
          .map((c) => (PLATE_CLASSES.has(c) ? `gs-${c}` : c))
          .join(" ")}"`,
    );
  return stripSize(svg, attrs);
}

/** Inline the construction plate. */
export const inlinePlate = (raw: string) =>
  inlineSheet(raw, 'class="gs-plate-svg" aria-hidden="true" focusable="false"');

/** Inline the luminous construction sheet shown by `view: construction`. */
export const inlineLuminous = (raw: string) =>
  inlineSheet(raw, 'class="gs-lum-sheet" aria-hidden="true" focusable="false"');

/** Inline the stacked wordmark so it fills with `currentColor`. */
export function inlineWordstack(raw: string): string {
  return stripSize(
    raw,
    'class="gs-wordstack-svg" fill="currentColor" aria-hidden="true" focusable="false"',
  );
}

/** The `d` attribute of each glyph run in the wordstack: [GRAPH, SOCIETY]. */
export function wordstackPaths(raw: string): string[] {
  return [...raw.matchAll(/\sd="([^"]+)"/g)].map((m) => m[1]!);
}

/** A standalone SVG as a `data:` URI, so it renders as an image with its own styles and animations sealed in. */
export const svgDataUri = (raw: string) =>
  "data:image/svg+xml," +
  raw
    .trim()
    .replace(/[\r\n]+/g, " ")
    .replace(/[%#<>"]/g, encodeURIComponent);
