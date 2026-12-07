import { execFileSync } from "node:child_process";
import path from "node:path";

// `view: git` — the site changelog, read from the repository's history. Only commits that
// touch the content directory are told in full; every other commit is reduced to a notice
// that the website's source code or plugins changed, so the page never narrates code work.

export type FileStatus = "added" | "modified" | "deleted" | "renamed";
export type FileChange = { status: FileStatus; path: string; from?: string };
export type Commit = { hash: string; date: string; subject: string; files: FileChange[] };

export type Notice = "source" | "plugins";
export const noticeText: Record<Notice, string> = {
  source: "Website source code updated.",
  plugins: "Website plugins updated.",
};

export type ChangelogEntry =
  | {
      kind: "content";
      hash: string;
      date: string;
      subject: string;
      /** Changed files under the content directory, with paths relative to it. */
      files: FileChange[];
      notices: Notice[];
    }
  | { kind: "notice"; date: string; notices: Notice[] };

const RS = "\x1e";
const US = "\x1f";
const LOG_FORMAT = `${RS}%H${US}%aI${US}%s`;

const statusOf = (code: string): FileStatus =>
  code.startsWith("A")
    ? "added"
    : code.startsWith("D")
      ? "deleted"
      : code.startsWith("R")
        ? "renamed"
        : "modified";

/** Parse `git log --format=LOG_FORMAT --name-status` output, newest commit first. */
export function parseGitLog(output: string): Commit[] {
  return output
    .split(RS)
    .filter((record) => record.trim())
    .map((record) => {
      const [header = "", ...lines] = record.split("\n");
      const [hash = "", date = "", subject = ""] = header.split(US);
      const files = lines
        .filter((line) => line.trim())
        .map((line): FileChange => {
          const [code = "", a = "", b = ""] = line.split("\t");
          const status = statusOf(code);
          return status === "renamed" || code.startsWith("C")
            ? { status, path: b, from: a }
            : { status, path: a };
        });
      return { hash, date, subject, files };
    });
}

const within = (file: string, dir: string) =>
  dir === "" || dir === "." || file === dir || file.startsWith(`${dir}/`);

export type ChangelogOptions = {
  /** Content directory, relative to the repository root. */
  contentDir: string;
  /** Paths (relative to the repository root) whose changes count as plugin updates. */
  pluginPaths: string[];
};

/**
 * Turn commits into changelog entries. A commit touching the content directory becomes a
 * `content` entry carrying its content files; whatever else it touched is a notice. A commit
 * outside content is a bare notice, and a run of those on one day folds into one entry.
 */
export function buildChangelog(commits: Commit[], options: ChangelogOptions): ChangelogEntry[] {
  const contentDir = options.contentDir.replace(/^\.\/|\/$/g, "");
  const entries: ChangelogEntry[] = [];

  for (const commit of commits) {
    const content: FileChange[] = [];
    const notices = new Set<Notice>();

    for (const file of commit.files) {
      for (const p of [file.path, file.from].filter((p): p is string => !!p)) {
        if (within(p, contentDir)) continue;
        notices.add(options.pluginPaths.some((dir) => within(p, dir)) ? "plugins" : "source");
      }
      const touchesContent = [file.path, file.from].some((p) => p && within(p, contentDir));
      if (!touchesContent) continue;
      const rel = (p: string) => (within(p, contentDir) ? path.posix.relative(contentDir, p) : p);
      content.push(
        file.from
          ? { status: file.status, path: rel(file.path), from: rel(file.from) }
          : { status: file.status, path: rel(file.path) },
      );
    }

    const ordered = (["source", "plugins"] as const).filter((n) => notices.has(n));
    const date = commit.date.slice(0, 10);

    if (content.length) {
      entries.push({
        kind: "content",
        hash: commit.hash,
        date,
        subject: commit.subject,
        files: content,
        notices: ordered,
      });
    } else if (ordered.length) {
      const last = entries.at(-1);
      if (last?.kind === "notice" && last.date === date) {
        last.notices = (["source", "plugins"] as const).filter(
          (n) => last.notices.includes(n) || notices.has(n),
        );
      } else {
        entries.push({ kind: "notice", date, notices: ordered });
      }
    }
  }

  return entries;
}

export const git = (cwd: string, args: string[]) =>
  execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    stdio: ["ignore", "pipe", "ignore"],
  });

/** A repository's history read into changelog entries, with what links back to it need. */
export type RepoChangelog = {
  entries: ChangelogEntry[];
  /** Content directory relative to the repository root, e.g. `content`. */
  contentDir: string;
  /** Browsable https URL of the `origin` remote, when it has one. */
  repoUrl?: string;
  /** Checked-out branch, for edit links; `main` on a detached HEAD. */
  branch: string;
};

/** `git@host:owner/repo.git` or `https://host/owner/repo.git` as `https://host/owner/repo`. */
export function browsableRemote(remote: string): string | undefined {
  const url = remote.trim().replace(/\.git$/, "");
  const ssh = /^(?:ssh:\/\/)?git@([^:/]+)[:/](.+)$/.exec(url);
  if (ssh) return `https://${ssh[1]}/${ssh[2]}`;
  if (/^https?:\/\//.test(url)) return url.replace(/^http:/, "https:").replace(/\/\/[^@/]+@/, "//");
  return undefined;
}

let cache: { key: string; changelog: RepoChangelog } | undefined;

/**
 * Read the changelog for the repository that holds `contentDirectory`. Plugin paths are the
 * repository's submodules plus `quartz.lock.json`. Returns no entries outside a git checkout.
 */
export function readChangelog(contentDirectory: string): RepoChangelog {
  const absContent = path.resolve(contentDirectory);
  let root: string;
  let head: string;
  try {
    root = git(absContent, ["rev-parse", "--show-toplevel"]).trim();
    head = git(root, ["rev-parse", "HEAD"]).trim();
  } catch {
    return { entries: [], contentDir: contentDirectory, branch: "main" };
  }

  const key = `${root}\0${absContent}\0${head}`;
  if (cache?.key === key) return cache.changelog;

  const optional = (args: string[]) => {
    try {
      return git(root, args).trim();
    } catch {
      return "";
    }
  };

  const submodules = optional(["config", "-f", ".gitmodules", "--get-regexp", "path"])
    .split("\n")
    .map((line) => line.split(" ").slice(1).join(" ").trim())
    .filter(Boolean);

  const log = git(root, [
    "-c",
    "core.quotePath=false",
    "log",
    `--format=${LOG_FORMAT}`,
    "--name-status",
    "-M",
  ]);
  const contentDir = path.relative(root, absContent).split(path.sep).join("/");
  const changelog: RepoChangelog = {
    entries: buildChangelog(parseGitLog(log), {
      contentDir,
      pluginPaths: [...submodules, "quartz.lock.json"],
    }),
    contentDir,
    repoUrl: browsableRemote(optional(["remote", "get-url", "origin"])),
    branch: optional(["symbolic-ref", "--short", "HEAD"]) || "main",
  };
  cache = { key, changelog };
  return changelog;
}
