import { readFileSync } from "fs";
import { describe, expect, it } from "vitest";
import { inlineLuminous, inlinePlate, inlineWordstack, wordstackPaths } from "../src/util/svg";

const asset = (name: string) =>
  readFileSync(new URL(`../src/assets/${name}`, import.meta.url), "utf8");

describe("inline SVG helpers", () => {
  it("strips the plate's standalone chrome and scopes its classes", () => {
    const svg = inlinePlate(asset("logomark-construction-animated.svg"));
    expect(svg).not.toContain("<style>");
    expect(svg).not.toContain('fill="#f1f0ec"');
    expect(svg).not.toMatch(/<svg[^>]*\swidth=/);
    expect(svg).toContain('class="gs-plate-svg"');
    expect(svg).toContain('class="gs-c gs-fade"');
    expect(svg).not.toMatch(/class="(draw|fade|m |c )/);
  });

  it("scopes the luminous sheet and keeps the ids its script drives", () => {
    const svg = inlineLuminous(asset("gs-mark-luminous.svg"));
    expect(svg).not.toContain("<style>");
    expect(svg).toContain('class="gs-lum-sheet"');
    expect(svg).not.toMatch(/class="(draw|fade|m |c )/);
    for (const id of ["gs-lum-guides", "gs-lum-labels", "gs-lum-fill", "gs-lum-outline"]) {
      expect(svg).toContain(`id="${id}"`);
    }
  });

  it("splits the wordstack into GRAPH and SOCIETY runs", () => {
    const raw = asset("wordstack.svg");
    expect(wordstackPaths(raw)).toHaveLength(2);
    expect(inlineWordstack(raw)).toMatch(/^<svg[^>]*fill="currentColor"/);
  });
});
