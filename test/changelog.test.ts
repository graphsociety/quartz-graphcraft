import { execFileSync } from "node:child_process";
vi.mock("../src/components/scripts/changelog.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/styles/changelog.scss", () => ({ default: "" }));
vi.mock("../src/components/scripts/changelog-stats.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/styles/changelog-stats.scss", () => ({ default: "" }));
import { describe, expect, it, vi } from "vitest";
import path from "node:path";
import fs from "node:fs/promises";
import { tmpdir } from "node:os";
import type { Root } from "hast";
import { VFile } from "vfile";
import { GitChangelog, GitChangelogPages } from "../src/changelog";
import { browsableRemote } from "../src/util/git-changelog";
import { paginate, toChangelogItems } from "../src/util/changelog-pages";
import { createCtx } from "./helpers";

const published = new Map([
  ["about.md", { slug: "about", title: "About" }],
  ["research/index.md", { slug: "research/index", title: "Research" }],
]);
const links = { contentDir: "content", repoUrl: "https://github.com/o/r", branch: "main" };

describe("changelog pages", () => {
  it("names published notes with page and edit URLs, and only counts the rest", () => {
    const items = toChangelogItems(
      {
        ...links,
        entries: [
          {
            kind: "content",
            hash: "abc1234def",
            date: "2026-10-05",
            subject: "update about",
            files: [
              { status: "modified", path: "about.md" },
              { status: "modified", path: "research/index.md" },
              { status: "added", path: "private-draft.md" },
              { status: "deleted", path: "about-old.md" },
            ],
            notices: ["source"],
          },
        ],
      },
      published,
    );
    expect(items).toEqual([
      {
        type: "content",
        day: "2026-10-05",
        hash: "abc1234def",
        subject: "update about",
        commitUrl: "https://github.com/o/r/commit/abc1234def",
        files: [
          {
            status: "modified",
            title: "About",
            href: "about",
            editUrl: "https://github.com/o/r/edit/main/content/about.md",
          },
          {
            status: "modified",
            title: "Research",
            href: "research/",
            editUrl: "https://github.com/o/r/edit/main/content/research/index.md",
          },
        ],
        unlisted: 2,
        notices: ["source"],
      },
    ]);
  });

  it("hides the message and commit of a revision that touched only unlisted files", () => {
    const [item] = toChangelogItems(
      {
        ...links,
        entries: [
          {
            kind: "content",
            hash: "abc",
            date: "2026-10-05",
            subject: "notes on a secret",
            files: [{ status: "added", path: "scratchpad.md" }],
            notices: [],
          },
        ],
      },
      published,
    );
    expect(item).toMatchObject({ subject: null, files: [], unlisted: 1 });
    expect(item).not.toHaveProperty("commitUrl");
  });

  it("publishes no links without a repository", () => {
    const [item] = toChangelogItems(
      {
        contentDir: "content",
        branch: "main",
        entries: [
          {
            kind: "content",
            hash: "abc",
            date: "2026-10-05",
            subject: "s",
            files: [{ status: "modified", path: "about.md" }],
            notices: [],
          },
        ],
      },
      published,
    );
    expect(JSON.stringify(item)).not.toContain("http");
  });

  it("cuts items into numbered pages, keeping one page when empty", () => {
    const items = Array.from({ length: 5 }, (_, i) => ({
      type: "notice" as const,
      day: `2026-10-0${i + 1}`,
      notices: ["source" as const],
    }));
    const { index, pages } = paginate(items, 2, "now");
    expect(index).toEqual({
      version: 1,
      generatedAt: "now",
      total: 5,
      pageSize: 2,
      pages: ["page-1.json", "page-2.json", "page-3.json"],
    });
    expect(pages.map((p) => p.items.length)).toEqual([2, 2, 1]);
    expect(paginate([], 2, "now").index.pages).toEqual(["page-1.json"]);
  });

  it("reads ssh and https remotes as browsable URLs", () => {
    expect(browsableRemote("git@github.com:jerlendds/graphsociety.org.git")).toBe(
      "https://github.com/jerlendds/graphsociety.org",
    );
    expect(browsableRemote("https://user:tok@gitlab.com/a/b.git")).toBe("https://gitlab.com/a/b");
    expect(browsableRemote("/srv/git/site")).toBeUndefined();
  });
});

describe("GitChangelog transformer", () => {
  const run = (frontmatter: Record<string, unknown>, slug: string) => {
    const tree: Root = { type: "root", children: [] };
    const file = new VFile("");
    file.data = { frontmatter, slug } as VFile["data"];
    const [plugin] = GitChangelog().htmlPlugins!(createCtx()) as [
      () => (t: Root, f: VFile) => void,
    ];
    plugin()(tree, file);
    return tree;
  };

  it("mounts the changelog in view: git notes, pointing at the index from the note's depth", () => {
    expect(run({ view: "git" }, "changelog").children[0]).toMatchObject({
      properties: { dataGsChangelog: "./static/changelog/index.json" },
    });
    expect(run({ view: "git" }, "meta/changelog").children[0]).toMatchObject({
      properties: {
        dataGsChangelog: "../static/changelog/index.json",
        dataGsChangelogStats: "../static/changelog/stats.json",
      },
    });
    expect(run({ view: "article" }, "about").children).toEqual([]);
  });
});

// A repository of its own, so the test does not depend on where Graphcraft is checked out.
async function contentRepo() {
  const root = await fs.mkdtemp(path.join(tmpdir(), "quartz-clog-repo-"));
  const directory = path.join(root, "content");
  await fs.mkdir(directory);
  await fs.writeFile(path.join(directory, "note.md"), "# Note\n");
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, stdio: "ignore" });
  git("init");
  git("add", ".");
  git(
    ...["-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false"],
    ...["commit", "-m", "add a note"],
  );
  return directory;
}

describe("GitChangelogPages emitter", () => {
  it("writes the index, pages and stats into static/changelog", async () => {
    const output = await fs.mkdtemp(path.join(tmpdir(), "quartz-clog-"));
    const ctx = createCtx({ argv: { output, directory: await contentRepo() } });
    const written = await GitChangelogPages({ changelogPageSize: 5, changelogRepoUrl: false }).emit(
      ctx,
      [],
      { css: [], js: [], additionalHead: [] },
    );
    const files = (written as string[]).map((f) => path.relative(output, f)).sort();
    expect(files[0]).toBe(path.join("static", "changelog", "index.json"));
    const index = JSON.parse(
      await fs.readFile(path.join(output, "static/changelog/index.json"), "utf8"),
    );
    expect(index.pages.length).toBe(files.length - 2);
    const page = await fs.readFile(path.join(output, "static/changelog/page-1.json"), "utf8");
    expect(page).not.toContain("http");
    // No notes are published here, so the stats name none.
    expect(files).toContain(path.join("static", "changelog", "stats.json"));
    const stats = JSON.parse(
      await fs.readFile(path.join(output, "static/changelog/stats.json"), "utf8"),
    );
    expect(stats.commits).toBeGreaterThan(0);
    expect(stats.days.length).toBeGreaterThan(0);
    expect([stats.churn, stats.edits, stats.articles]).toEqual([[], [], []]);
  });
});
