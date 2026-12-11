vi.mock("../src/components/scripts/archive.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/scripts/notes.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/scripts/theme.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/scripts/construction.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/scripts/poem.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/scripts/orb.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/scripts/text-cycler.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/scripts/hairline-mount.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/scripts/programme.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/scripts/bench.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/scripts/venn.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/scripts/send.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/scripts/statement.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/scripts/back-top.inline.ts", () => ({ default: "" }));
import { describe, expect, it, vi } from "vitest";
import { LandingPage, landingPageMatcher } from "../src/landing-page";
import { selectArchiveEntries } from "../src/components/LandingBody";
import { assertFullSlug } from "./helpers";

describe("LandingPage", () => {
  it("matches only the explicit landing frontmatter value", () => {
    const base = { slug: assertFullSlug("index"), cfg: {} };
    expect(
      landingPageMatcher({
        ...base,
        fileData: { frontmatter: { title: "Home", pageType: "landing" } },
      }),
    ).toBe(true);
    expect(
      landingPageMatcher({
        ...base,
        fileData: { frontmatter: { title: "Note", pageType: "article" } },
      }),
    ).toBe(false);
    expect(landingPageMatcher({ ...base, fileData: {} })).toBe(false);
  });

  it("takes over a page set to view: home without pageType", () => {
    expect(
      landingPageMatcher({
        slug: assertFullSlug("index"),
        cfg: {},
        fileData: { frontmatter: { title: "Home", view: "home" } },
      }),
    ).toBe(true);
  });

  it("takes over any page set to view: construction", () => {
    const base = { slug: assertFullSlug("notes/draft"), cfg: {} };
    expect(
      landingPageMatcher({
        ...base,
        fileData: { frontmatter: { title: "Draft", view: "construction" } },
      }),
    ).toBe(true);
    expect(
      landingPageMatcher({
        ...base,
        fileData: { frontmatter: { title: "Draft", view: "article" } },
      }),
    ).toBe(false);
  });

  it("leaves view: git to the notes frame, where the changelog renders", () => {
    expect(
      landingPageMatcher({
        slug: assertFullSlug("changelog"),
        cfg: {},
        fileData: { frontmatter: { title: "Changelog", view: "git" } },
      }),
    ).toBe(false);
  });

  it("uses the high-priority landing layout and minimal frame", () => {
    const pageType = LandingPage();
    expect(pageType.priority).toBe(100);
    expect(pageType.layout).toBe("landing");
    expect(pageType.frame).toBe("minimal");
  });

  it("includes typed articles and excludes drafts, unlisted entries, and indexes", () => {
    const base = { kind: "software", view: "article" };
    const files = [
      { slug: "work/tool", frontmatter: base },
      { slug: "work/index", frontmatter: { ...base, view: "work" } },
      { slug: "draft", frontmatter: { ...base, draft: true } },
      { slug: "draft-string", frontmatter: { ...base, draft: "true" } },
      { slug: "private", frontmatter: { ...base, unlisted: true } },
      { slug: "public", frontmatter: { ...base, draft: "false" } },
    ];
    expect(selectArchiveEntries(files).map((e) => e.slug)).toEqual(["work/tool", "public"]);
  });
});
