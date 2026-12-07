import fs from "node:fs";
import path from "node:path";
import LZString from "lz-string";

// Excalidraw drawings embedded in notes with Obsidian's `![[Drawing.excalidraw]]`. This
// module is the light half: it finds embeds, resolves them to drawing files, and reads the
// scene out of a file. Rendering lives in ./render, loaded only when a page has a drawing.

export type Scene = {
  elements: unknown[];
  appState: Record<string, unknown>;
  files: Record<string, unknown>;
};

export type Embed = { target: string; width?: number };

/** `![[Name.excalidraw]]`, `![[Name.excalidraw.md|600]]`, `![alt](Name.excalidraw)`. */
const WIKI_EMBED = /!\[\[([^\]|#\n]+?\.excalidraw(?:\.md)?)(?:\|([^\]\n]*))?\]\]/g;
const MD_EMBED = /!\[([^\]\n]*)\]\(([^)\n]+?\.excalidraw(?:\.md)?)\)/g;
const FENCE = /^(```|~~~)/;

const escapeAttr = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The placeholder an embed becomes; the HTML pass renders the drawing into it. */
export const placeholder = ({ target, width }: Embed) =>
  `\n<div class="gs-excalidraw" data-gs-excalidraw="${escapeAttr(target)}"${
    width ? ` data-gs-width="${width}"` : ""
  }></div>\n`;

const widthOf = (alias?: string) => {
  const n = Number.parseInt((alias ?? "").split("x")[0]!.trim(), 10);
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

/** Swaps drawing embeds for placeholders, leaving fenced code alone. */
export function replaceEmbeds(src: string): string {
  if (!src.includes(".excalidraw")) return src;
  let fenced = false;
  return src
    .split("\n")
    .map((line) => {
      if (FENCE.test(line.trimStart())) fenced = !fenced;
      if (fenced) return line;
      return line
        .replace(WIKI_EMBED, (_m, target: string, alias?: string) =>
          placeholder({ target: decodeURI(target.trim()), width: widthOf(alias) }),
        )
        .replace(MD_EMBED, (_m, _alt: string, target: string) =>
          placeholder({ target: decodeURI(target.trim()) }),
        );
    })
    .join("\n");
}

/** True for a drawing's own file, which is source for embeds rather than a page. */
export const isDrawingFile = (file: string, frontmatter?: Record<string, unknown>) =>
  /\.excalidraw(\.md)?$/i.test(file) || frontmatter?.["excalidraw-plugin"] !== undefined;

const walk = (dir: string, out: string[] = []) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.excalidraw(\.md)?$/i.test(entry.name)) out.push(full);
  }
  return out;
};

const index = new Map<string, string[]>();

/**
 * The drawing file an embed names, searched like Obsidian does: a path relative to the
 * content root first, then any file with that name. `.md` is optional either way.
 */
export function resolveDrawing(contentDir: string, target: string): string | undefined {
  const root = path.resolve(contentDir);
  const names = [target, `${target}.md`].map((t) => t.replace(/^\/+/, ""));
  for (const name of names) {
    const direct = path.join(root, name);
    if (direct.startsWith(root + path.sep) && fs.existsSync(direct)) return direct;
  }
  const find = (files: string[]) =>
    files.find((f) => names.some((n) => f.endsWith(path.sep + path.basename(n))));
  let files = index.get(root);
  let found = files && find(files);
  if (!found) {
    // A drawing added since the last look; refresh once.
    files = fs.existsSync(root) ? walk(root) : [];
    index.set(root, files);
    found = find(files);
  }
  return found;
}

/** The scene in a drawing file: Obsidian's compressed or plain JSON block, or bare JSON. */
export function parseDrawing(src: string): Scene {
  const trimmed = src.trimStart();
  let json: string | null = null;
  if (trimmed.startsWith("{")) json = trimmed;
  else {
    const compressed = /```compressed-json\s*\n([\s\S]*?)```/.exec(src);
    const plain = /```json\s*\n([\s\S]*?)```/.exec(src);
    if (compressed) json = LZString.decompressFromBase64(compressed[1]!.replace(/\s+/g, ""));
    else if (plain) json = plain[1]!;
  }
  if (!json) throw new Error("no drawing data found");
  const data = JSON.parse(json) as Partial<Scene>;
  return {
    elements: Array.isArray(data.elements) ? data.elements : [],
    appState: data.appState ?? {},
    files: data.files ?? {},
  };
}
