import { describe, expect, it } from "vitest";
import { buildChangelog, parseGitLog, type Commit } from "../src/util/git-changelog";

const commit = (hash: string, files: Commit["files"], date = "2026-10-05T10:00:00+00:00") => ({
  hash,
  date,
  subject: `commit ${hash}`,
  files,
});

const options = { contentDir: "content", pluginPaths: ["graphcraft", "quartz.lock.json"] };

describe("git changelog", () => {
  it("parses name-status records, renames included", () => {
    const log = [
      "\x1eaaa\x1f2026-10-05T10:00:00+00:00\x1fupdate about",
      "",
      "M\tcontent/about.md",
      "R087\tcontent/old.md\tcontent/new.md",
      "\x1ebbb\x1f2026-10-04T09:00:00+00:00\x1fupdate submod",
      "",
      "M\tgraphcraft",
      "",
    ].join("\n");
    expect(parseGitLog(log)).toEqual([
      {
        hash: "aaa",
        date: "2026-10-05T10:00:00+00:00",
        subject: "update about",
        files: [
          { status: "modified", path: "content/about.md" },
          { status: "renamed", path: "content/new.md", from: "content/old.md" },
        ],
      },
      {
        hash: "bbb",
        date: "2026-10-04T09:00:00+00:00",
        subject: "update submod",
        files: [{ status: "modified", path: "graphcraft" }],
      },
    ]);
  });

  it("tells content commits in full and reduces the rest to notices", () => {
    const entries = buildChangelog(
      [
        commit("c1", [
          { status: "modified", path: "content/about.md" },
          { status: "modified", path: "quartz/styles/site.scss" },
        ]),
        commit("c2", [{ status: "modified", path: "graphcraft" }]),
        commit("c3", [{ status: "modified", path: "README.md" }]),
        commit("c4", [{ status: "added", path: "content/notes/a.md" }]),
      ],
      options,
    );
    expect(entries).toEqual([
      {
        kind: "content",
        hash: "c1",
        date: "2026-10-05",
        subject: "commit c1",
        files: [{ status: "modified", path: "about.md" }],
        notices: ["source"],
      },
      { kind: "notice", date: "2026-10-05", notices: ["source", "plugins"] },
      {
        kind: "content",
        hash: "c4",
        date: "2026-10-05",
        subject: "commit c4",
        files: [{ status: "added", path: "notes/a.md" }],
        notices: [],
      },
    ]);
  });

  it("keeps notices from different days apart", () => {
    const entries = buildChangelog(
      [
        commit("a", [{ status: "modified", path: "quartz.lock.json" }], "2026-10-05T00:00:00Z"),
        commit("b", [{ status: "modified", path: "quartz.ts" }], "2026-10-04T00:00:00Z"),
      ],
      options,
    );
    expect(entries).toEqual([
      { kind: "notice", date: "2026-10-05", notices: ["plugins"] },
      { kind: "notice", date: "2026-10-04", notices: ["source"] },
    ]);
  });

  it("does not mistake a sibling directory for content", () => {
    const entries = buildChangelog(
      [commit("a", [{ status: "modified", path: "content-old/x.md" }])],
      options,
    );
    expect(entries).toEqual([{ kind: "notice", date: "2026-10-05", notices: ["source"] }]);
  });
});
