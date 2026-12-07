import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import LZString from "lz-string";
import {
  isDrawingFile,
  parseDrawing,
  replaceEmbeds,
  resolveDrawing,
} from "../src/excalidraw/scene";

const scene = { type: "excalidraw", elements: [{ type: "rectangle" }], appState: { a: 1 } };

describe("Excalidraw embeds", () => {
  it("turns wikilink and image embeds into placeholders, with Obsidian's width", () => {
    const out = replaceEmbeds(
      "a\n![[Drawing 1.excalidraw]]\n![[d/Two.excalidraw.md|600]]\n![alt](Three.excalidraw)",
    );
    expect(out).toContain('<div class="gs-excalidraw" data-gs-excalidraw="Drawing 1.excalidraw">');
    expect(out).toContain('data-gs-excalidraw="d/Two.excalidraw.md" data-gs-width="600"');
    expect(out).toContain('data-gs-excalidraw="Three.excalidraw"');
  });

  it("leaves embeds in fenced code and other embeds alone", () => {
    const src = "```\n![[Drawing.excalidraw]]\n```\n![[photo.png]]";
    expect(replaceEmbeds(src)).toBe(src);
  });

  it("escapes names in the placeholder", () => {
    expect(replaceEmbeds('![[a"<b.excalidraw]]')).toContain(
      'data-gs-excalidraw="a&quot;&lt;b.excalidraw"',
    );
  });

  it("reads compressed and plain Obsidian drawings, and bare JSON", () => {
    const compressed = `---\nexcalidraw-plugin: parsed\n---\n## Drawing\n\`\`\`compressed-json\n${LZString.compressToBase64(JSON.stringify(scene)).replace(/(.{60})/g, "$1\n\n")}\n\`\`\`\n%%`;
    const plain = `## Drawing\n\`\`\`json\n${JSON.stringify(scene)}\n\`\`\``;
    for (const src of [compressed, plain, JSON.stringify(scene)]) {
      expect(parseDrawing(src)).toEqual({
        elements: scene.elements,
        appState: scene.appState,
        files: {},
      });
    }
    expect(() => parseDrawing("# just a note")).toThrow();
  });

  it("knows a drawing file by name or by its frontmatter", () => {
    expect(isDrawingFile("Excalidraw/Drawing.excalidraw.md")).toBe(true);
    expect(isDrawingFile("Sketch.md", { "excalidraw-plugin": "parsed" })).toBe(true);
    expect(isDrawingFile("now.md", {})).toBe(false);
  });

  it("resolves an embed by path, then by name anywhere, like Obsidian", () => {
    const root = fs.mkdtempSync(path.join(tmpdir(), "gs-excalidraw-"));
    fs.mkdirSync(path.join(root, "Excalidraw"));
    const file = path.join(root, "Excalidraw", "Drawing 1.excalidraw.md");
    fs.writeFileSync(file, "x");
    expect(resolveDrawing(root, "Drawing 1.excalidraw")).toBe(file);
    expect(resolveDrawing(root, "Excalidraw/Drawing 1.excalidraw.md")).toBe(file);
    expect(resolveDrawing(root, "Nope.excalidraw")).toBeUndefined();
    expect(resolveDrawing(root, "../outside.excalidraw")).toBeUndefined();
  });
});
