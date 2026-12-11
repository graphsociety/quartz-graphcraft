import { describe, expect, it } from "vitest";
import {
  buildStats,
  languageOf,
  parseNumstatLog,
  splitRename,
  type StatCommit,
} from "../src/util/git-stats";

const commit = (
  hash: string,
  date: string,
  files: StatCommit["files"],
  deleted: string[] = [],
): StatCommit => ({ hash, date, files, deleted });

const published = new Map([
  ["about.md", { slug: "about", title: "About" }],
  ["notes/new.md", { slug: "notes/new", title: "New" }],
]);
const options = { contentDir: "content", ignore: ["graphcraft"] };

describe("git stats", () => {
  it("splits numstat rename specs", () => {
    expect(splitRename("content/{old => notes}/a.md")).toEqual({
      from: "content/old/a.md",
      path: "content/notes/a.md",
    });
    expect(splitRename("content/{ => notes}/a.md")).toEqual({
      from: "content/a.md",
      path: "content/notes/a.md",
    });
    expect(splitRename("a.md => b.md")).toEqual({ from: "a.md", path: "b.md" });
    expect(splitRename("plain.md")).toEqual({ path: "plain.md" });
  });

  it("parses numstat records with their deletions", () => {
    const log = [
      "\x1eaaa\x1f2026-10-05T10:00:00+00:00",
      "",
      "3\t1\tcontent/about.md",
      "-\t-\timg.png",
      "0\t4\tgone.ts",
      " delete mode 100644 gone.ts",
      " create mode 100644 img.png",
      "",
    ].join("\n");
    expect(parseNumstatLog(log)).toEqual([
      {
        hash: "aaa",
        date: "2026-10-05T10:00:00+00:00",
        files: [
          { path: "content/about.md", add: 3, del: 1 },
          { path: "img.png", add: null, del: null },
          { path: "gone.ts", add: 0, del: 4 },
        ],
        deleted: ["gone.ts"],
      },
    ]);
  });

  it("replays history into daily snapshots", () => {
    const stats = buildStats(
      [
        commit("c1", "2026-10-05T09:00:00+00:00", [
          { path: "content/about.md", add: 10, del: 0 },
          { path: "src/a.ts", add: 20, del: 0 },
          { path: "package-lock.json", add: 5000, del: 0 },
          { path: "graphcraft", add: 1, del: 0 },
        ]),
        commit("c2", "2026-10-05T18:00:00+00:00", [{ path: "content/about.md", add: 2, del: 4 }]),
        commit(
          "c3",
          "2026-10-06T09:00:00+00:00",
          [
            { path: "content/notes/new.md", from: "content/old.md", add: 1, del: 0 },
            { path: "src/a.ts", add: 0, del: 20 },
          ],
          ["src/a.ts"],
        ),
      ],
      new Map([...published]),
      options,
      "2026-10-07T00:00:00Z",
    );

    expect(stats.commits).toBe(3);
    expect(stats.days.map(({ langs: _langs, ...d }) => d)).toEqual([
      { day: "2026-10-05", commits: 2, add: 32, del: 4, loc: 28, files: 2, dirs: 2 },
      { day: "2026-10-06", commits: 1, add: 1, del: 20, loc: 9, files: 2, dirs: 2 },
    ]);
    // TypeScript is gone by the end, so it isn't one of the leading languages.
    expect(stats.languages).toEqual(["Markdown", "Other"]);
    expect(stats.days.map((d) => d.langs)).toEqual([
      [8, 20],
      [9, 0],
    ]);
    expect(stats.churn).toEqual([
      { title: "About", href: "about", folder: "", add: 12, del: 4 },
      { title: "New", href: "notes/new", folder: "notes", add: 1, del: 0 },
    ]);
    expect(stats.edits.map((e) => [e.title, e.count])).toEqual([
      ["About", 2],
      ["New", 1],
    ]);
    expect(stats.articles).toEqual([
      { title: "About", href: "about", folder: "", created: "2026-10-05", modified: "2026-10-05" },
      {
        title: "New",
        href: "notes/new",
        folder: "notes",
        created: "2026-10-06",
        modified: "2026-10-06",
      },
    ]);
  });

  it("follows a published note through a rename", () => {
    const stats = buildStats(
      [
        commit("c1", "2026-10-01T09:00:00+00:00", [{ path: "content/old.md", add: 4, del: 0 }]),
        commit("c2", "2026-10-03T09:00:00+00:00", [
          { path: "content/notes/new.md", from: "content/old.md", add: 1, del: 1 },
        ]),
      ],
      published,
      options,
      "2026-10-04T00:00:00Z",
    );
    expect(stats.articles).toEqual([
      {
        title: "New",
        href: "notes/new",
        folder: "notes",
        created: "2026-10-01",
        modified: "2026-10-03",
      },
    ]);
    expect(stats.edits[0]!.count).toBe(2);
    expect(stats.days.at(-1)!.loc).toBe(4);
  });

  it("names languages by extension", () => {
    expect(languageOf("a/b.tsx")).toBe("TypeScript");
    expect(languageOf("x.SCSS")).toBe("SCSS");
    expect(languageOf("Makefile")).toBe("Other");
  });
});
