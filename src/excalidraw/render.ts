import { parseHTML } from "linkedom";
import type { Scene } from "./scene";

// Renders an Excalidraw scene to SVG at build time with Excalidraw's own exporter. It is
// built as its own module (dist/excalidraw-render.js, ~20MB) and imported only when a page
// embeds a drawing. The exporter expects a browser, so a small DOM is lent to it through
// the globals for the length of one render and taken back after; renders queue so no two
// share them, and nothing else in the build ever sees a `window`.

type ExportToSvg = (opts: {
  data: Scene;
  config?: { skipInliningFonts?: boolean; renderEmbeddables?: boolean; padding?: number };
}) => Promise<{ outerHTML: string }>;

const { window, document } = parseHTML("<!doctype html><html><head></head><body></body></html>");

// Text is laid out from canvas metrics. Stored elements already carry their sizes, so a
// rough average advance is enough for the few labels measured at export (frame names).
const metrics = {
  font: "16px sans-serif",
  measureText(text: string) {
    const px = Number.parseFloat(/(\d+(?:\.\d+)?)px/.exec(this.font)?.[1] ?? "16");
    return {
      width: text.length * px * 0.55,
      actualBoundingBoxAscent: px * 0.8,
      actualBoundingBoxDescent: px * 0.2,
    };
  },
};
const context = () =>
  new Proxy(metrics, {
    get: (target, key) => (key in target ? target[key as keyof typeof target] : () => {}),
    set: (target, key, value) => ((target as Record<PropertyKey, unknown>)[key] = value) || true,
  });
const createElement = document.createElement.bind(document);
document.createElement = ((tag: string, options?: ElementCreationOptions) => {
  const el = createElement(tag, options);
  if (tag.toLowerCase() === "canvas") Object.assign(el, { getContext: context });
  return el;
}) as typeof document.createElement;

const lent: Record<string, unknown> = {
  window,
  document,
  navigator: { userAgent: "node", platform: "", language: "en-US", clipboard: {} },
  devicePixelRatio: 1,
  HTMLCanvasElement: window.HTMLCanvasElement ?? class {},
};

async function withDom<T>(fn: () => Promise<T>): Promise<T> {
  const saved = new Map<string, PropertyDescriptor | undefined>();
  for (const [key, value] of Object.entries(lent)) {
    saved.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  }
  try {
    return await fn();
  } finally {
    for (const [key, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete (globalThis as Record<string, unknown>)[key];
    }
  }
}

let exporter: Promise<ExportToSvg> | undefined;
let queue: Promise<unknown> = Promise.resolve();

/** The scene as SVG markup, light or dark, with a transparent background. */
export function renderScene(scene: Scene, dark: boolean): Promise<string> {
  const run = queue.then(() =>
    withDom(async () => {
      exporter ??= import("@excalidraw/utils").then((m) => m.exportToSvg as ExportToSvg);
      const exportToSvg = await exporter;
      const svg = await exportToSvg({
        data: {
          elements: scene.elements,
          appState: { ...scene.appState, exportBackground: false, exportWithDarkMode: dark },
          files: scene.files,
        },
        config: { skipInliningFonts: true, renderEmbeddables: false },
      });
      return svg.outerHTML;
    }),
  );
  queue = run.catch(() => {});
  return run;
}
