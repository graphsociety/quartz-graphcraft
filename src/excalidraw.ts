import fs from "node:fs";
import { fileURLToPath } from "node:url";
import type { Element, ElementContent, Root } from "hast";
import { fromHtml } from "hast-util-from-html";
import { visit } from "unist-util-visit";
import { isDrawingFile, parseDrawing, replaceEmbeds, resolveDrawing } from "./excalidraw/scene";
import type { Scene } from "./excalidraw/scene";
import style from "./components/styles/excalidraw.scss";

// Excalidraw drawings inline in notes. `![[Drawing.excalidraw]]` becomes a placeholder in
// the Markdown; the HTML pass renders the drawing into it at build time as two inline
// SVGs, light and dark, with no background of their own, so the page's paper shows
// through in either theme and CSS shows the one matching it. The drawing files themselves
// are not published (see `excalidrawFilter`).

export { replaceEmbeds as excalidrawTextTransform, isDrawingFile };

type Renderer = { renderScene: (scene: Scene, dark: boolean) => Promise<string> };

// Built as dist/excalidraw-render.js beside this bundle; from source, the module itself.
// A computed specifier keeps the bundler from inlining its ~20MB here.
let renderer: Promise<Renderer> | undefined;
const loadRenderer = () => {
  if (!renderer) {
    const built = new URL("./excalidraw-render.js", import.meta.url);
    const source = new URL("./excalidraw/render.ts", import.meta.url);
    const url = fs.existsSync(fileURLToPath(built)) ? built : source;
    renderer = import(/* @vite-ignore */ url.href) as Promise<Renderer>;
  }
  return renderer;
};

const rendered = new Map<string, Promise<[string, string]>>();

/** Light and dark SVG for a drawing file, cached until the file changes. */
function renderDrawing(file: string): Promise<[string, string]> {
  const key = `${file}\0${fs.statSync(file).mtimeMs}`;
  let svgs = rendered.get(key);
  if (!svgs) {
    svgs = (async () => {
      const scene = parseDrawing(await fs.promises.readFile(file, "utf8"));
      const { renderScene } = await loadRenderer();
      return Promise.all([renderScene(scene, false), renderScene(scene, true)]);
    })();
    rendered.set(key, svgs);
    svgs.catch(() => rendered.delete(key));
  }
  return svgs;
}

/** An SVG string as hast, sized by its viewBox so CSS can scale it to the column. */
const svgNode = (markup: string, theme: "light" | "dark"): Element => {
  const svg = fromHtml(markup, { fragment: true }).children.find(
    (n): n is Element => n.type === "element" && n.tagName === "svg",
  );
  if (!svg) throw new Error("exporter returned no <svg>");
  delete svg.properties.width;
  delete svg.properties.height;
  // Linked shapes come wrapped in <a href>. Quartz's link pass would treat those as page
  // links and drop its external-link icon inside the drawing, scaled to drawing units, so
  // they carry SVG's xlink:href instead, which it leaves alone.
  visit(svg, "element", (node: Element) => {
    if (node.tagName !== "a" || node.properties.href === undefined) return;
    node.properties.xLinkHref = node.properties.href;
    delete node.properties.href;
    node.properties.target = "_blank";
    node.properties.rel = ["noopener", "noreferrer"];
  });
  return {
    type: "element",
    tagName: "div",
    properties: { className: ["gs-excalidraw-art"], dataTheme: theme },
    children: [svg],
  };
};

const note = (text: string): ElementContent => ({
  type: "element",
  tagName: "p",
  properties: { className: ["gs-excalidraw-missing"] },
  children: [{ type: "text", value: text }],
});

/** Renders every drawing placeholder in a note. */
export const rehypeExcalidraw = (contentDir: string) => () => async (tree: Root) => {
  const mounts: Element[] = [];
  visit(tree, "element", (node: Element) => {
    if (node.properties?.dataGsExcalidraw !== undefined) mounts.push(node);
  });

  await Promise.all(
    mounts.map(async (node) => {
      const target = String(node.properties.dataGsExcalidraw);
      const name = target.replace(/^.*\//, "").replace(/\.excalidraw(\.md)?$/, "");
      node.tagName = "figure";
      node.properties.ariaLabel = name;
      const width = Number(node.properties.dataGsWidth);
      if (width > 0) node.properties.style = `max-width: ${width}px`;

      const file = resolveDrawing(contentDir, target);
      if (!file) {
        console.warn(`[graphcraft] Excalidraw drawing not found: ${target}`);
        node.children = [note(`Drawing not found: ${name}`)];
        return;
      }
      try {
        const [light, dark] = await renderDrawing(file);
        node.children = [svgNode(light, "light"), svgNode(dark, "dark")];
      } catch (err) {
        console.warn(`[graphcraft] Excalidraw drawing failed to render: ${target}`, err);
        node.children = [note(`This drawing couldn't be rendered: ${name}`)];
      }
    }),
  );
};

export const excalidrawStyle = style;
