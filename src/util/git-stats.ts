import path from "node:path";
import { git } from "./git-changelog";
import type { PublishedNote } from "./changelog-pages";

// `view: git` — the repository's vital signs for the changelog's side panel. The history is
// replayed oldest first from `--numstat --summary`, keeping a line count per tracked file, and
// snapshotted at the end of every day that saw a commit. Only published notes are ever named;
// everything else is folded into the totals, as in the changelog itself.

const RS = "\x1e";
const US = "\x1f";
const LOG_FORMAT = `${RS}%H${US}%aI`;

/** One file in a commit: lines added and removed (null for binary), and where it moved from. */
export type NumstatFile = { path: string; from?: string; add: number | null; del: number | null };
export type StatCommit = { hash: string; date: string; files: NumstatFile[]; deleted: string[] };

/** `dir/{a => b}/f` or `a => b`, as numstat prints a rename, split into its two paths. */
export function splitRename(spec: string): { path: string; from?: string } {
  const brace = /^(.*)\{(.*) => (.*)\}(.*)$/.exec(spec);
  if (brace) {
    const [, pre = "", a = "", b = "", post = ""] = brace;
    const join = (mid: string) => `${pre}${mid}${post}`.replace(/\/{2,}/g, "/");
    return { from: join(a), path: join(b) };
  }
  const plain = spec.split(" => ");
  return plain.length === 2 ? { from: plain[0]!, path: plain[1]! } : { path: spec };
}

/** Parse `git log --format=LOG_FORMAT --numstat --summary` output, in the order given. */
export function parseNumstatLog(output: string): StatCommit[] {
  return output
    .split(RS)
    .filter((record) => record.trim())
    .map((record) => {
      const [header = "", ...lines] = record.split("\n");
      const [hash = "", date = ""] = header.split(US);
      const commit: StatCommit = { hash, date, files: [], deleted: [] };
      for (const line of lines) {
        const deleted = /^ delete mode \d+ (.+)$/.exec(line);
        if (deleted) {
          commit.deleted.push(deleted[1]!);
          continue;
        }
        const stat = /^(-|\d+)\t(-|\d+)\t(.+)$/.exec(line);
        if (!stat) continue;
        const count = (n: string) => (n === "-" ? null : Number(n));
        commit.files.push({ ...splitRename(stat[3]!), add: count(stat[1]!), del: count(stat[2]!) });
      }
      return commit;
    });
}

const LANGUAGES: Record<string, string> = {
  ts: "TypeScript",
  tsx: "TypeScript",
  mts: "TypeScript",
  cts: "TypeScript",
  js: "JavaScript",
  jsx: "JavaScript",
  mjs: "JavaScript",
  cjs: "JavaScript",
  scss: "SCSS",
  sass: "SCSS",
  css: "CSS",
  md: "Markdown",
  mdx: "Markdown",
  json: "JSON",
  yaml: "YAML",
  yml: "YAML",
  html: "HTML",
  sh: "Shell",
  bash: "Shell",
  svg: "SVG",
  py: "Python",
  rs: "Rust",
  toml: "TOML",
};
export const languageOf = (file: string) =>
  LANGUAGES[path.posix.extname(file).slice(1).toLowerCase()] ?? "Other";

/** Lockfiles and build caches: machine-written, and big enough to drown the real counts. */
const GENERATED = /(^|\/)(package-lock\.json|[^/]*\.lock(\.json)?|[^/]*\.tsbuildinfo)$/;

/** The repository at the end of a day that saw commits. */
export type StatDay = {
  day: string;
  commits: number;
  add: number;
  del: number;
  /** Tracked lines, files and directories once the day's commits are in. */
  loc: number;
  files: number;
  dirs: number;
  /** Lines per language, indexed like `ChangelogStats.languages`. */
  langs: number[];
};

export type ArticleRef = { title: string; href: string; folder: string };

export type ChangelogStats = {
  version: 1;
  generatedAt: string;
  firstCommit: string | null;
  lastCommit: string | null;
  commits: number;
  /** The leading languages by final line count, then `Other`. */
  languages: string[];
  days: StatDay[];
  /** Published notes by lines added plus removed, most first. */
  churn: (ArticleRef & { add: number; del: number })[];
  /** Published notes by the number of commits that touched them, most first. */
  edits: (ArticleRef & { count: number })[];
  /** Every published note still tracked, with the days it was added and last changed. */
  articles: (ArticleRef & { created: string; modified: string })[];
};

export type StatsOptions = {
  /** Content directory relative to the repository root. */
  contentDir: string;
  /** Paths left out entirely: submodules, which git counts as one line each. */
  ignore: string[];
  churnLimit?: number;
  languageLimit?: number;
};

type FileLife = {
  lines: number;
  add: number;
  del: number;
  count: number;
  created: string;
  modified: string;
};

const within = (file: string, dir: string) => file === dir || file.startsWith(`${dir}/`);
const noteHref = (slug: string) => slug.replace(/(^|\/)index$/, "$1");
const folderOf = (slug: string) => (slug.includes("/") ? slug.slice(0, slug.indexOf("/")) : "");

/**
 * Replay commits (oldest first) into daily snapshots and per-note tallies. Notes are looked
 * up in `published` by their path relative to the content directory.
 */
export function buildStats(
  commits: StatCommit[],
  published: Map<string, PublishedNote>,
  options: StatsOptions,
  generatedAt: string,
): ChangelogStats {
  const contentDir = options.contentDir.replace(/^\.\/|\/$/g, "");
  const skip = (p: string) => GENERATED.test(p) || options.ignore.some((dir) => within(p, dir));
  const live = new Map<string, FileLife>();
  const days: (Omit<StatDay, "langs"> & { byLang: Map<string, number> })[] = [];

  const snapshot = (day: string) => {
    let loc = 0;
    const dirs = new Set<string>();
    const byLang = new Map<string, number>();
    for (const [file, life] of live) {
      loc += life.lines;
      byLang.set(languageOf(file), (byLang.get(languageOf(file)) ?? 0) + life.lines);
      for (let d = path.posix.dirname(file); d !== "."; d = path.posix.dirname(d)) dirs.add(d);
    }
    const last = days.at(-1)!;
    Object.assign(last, { day, loc, files: live.size, dirs: dirs.size, byLang });
  };

  for (const commit of commits) {
    const day = commit.date.slice(0, 10);
    const current = days.at(-1);
    if (current && current.day !== day) snapshot(current.day);
    if (!current || current.day !== day) {
      days.push({ day, commits: 0, add: 0, del: 0, loc: 0, files: 0, dirs: 0, byLang: new Map() });
    }
    const today = days.at(-1)!;
    today.commits++;

    for (const file of commit.files) {
      if (skip(file.path)) continue;
      const add = file.add ?? 0;
      const del = file.del ?? 0;
      let life = live.get(file.path);
      if (file.from && file.from !== file.path) {
        life = live.get(file.from) ?? life;
        live.delete(file.from);
      }
      life ??= { lines: 0, add: 0, del: 0, count: 0, created: day, modified: day };
      // Binary files are tracked for the file counts but hold no lines.
      life.lines = file.add === null ? 0 : Math.max(0, life.lines + add - del);
      life.add += add;
      life.del += del;
      life.count++;
      life.modified = day;
      live.set(file.path, life);
      today.add += add;
      today.del += del;
    }
    for (const gone of commit.deleted) live.delete(gone);
  }
  const lastDay = days.at(-1);
  if (lastDay) snapshot(lastDay.day);

  const finalLangs = [...(lastDay?.byLang ?? new Map<string, number>())]
    .filter(([lang, n]) => lang !== "Other" && n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, options.languageLimit ?? 5)
    .map(([lang]) => lang);
  const languages = [...finalLangs, "Other"];

  const articles: ChangelogStats["articles"] = [];
  const tallies: (ArticleRef & FileLife)[] = [];
  for (const [file, life] of live) {
    if (!within(file, contentDir) && contentDir) continue;
    const note = published.get(contentDir ? path.posix.relative(contentDir, file) : file);
    if (!note) continue;
    const ref = { title: note.title, href: noteHref(note.slug), folder: folderOf(note.slug) };
    articles.push({ ...ref, created: life.created, modified: life.modified });
    tallies.push({ ...ref, ...life });
  }
  articles.sort((a, b) => a.created.localeCompare(b.created) || a.title.localeCompare(b.title));

  const ref = ({ title, href, folder }: ArticleRef) => ({ title, href, folder });
  return {
    version: 1,
    generatedAt,
    firstCommit: commits[0]?.date ?? null,
    lastCommit: commits.at(-1)?.date ?? null,
    commits: commits.length,
    languages,
    days: days.map(({ byLang, ...day }) => {
      const langs = languages.map(() => 0);
      for (const [lang, n] of byLang) {
        const i = finalLangs.indexOf(lang);
        langs[i === -1 ? languages.length - 1 : i]! += n;
      }
      return { ...day, langs };
    }),
    churn: tallies
      .filter((t) => t.add + t.del > 0)
      .sort((a, b) => b.add + b.del - (a.add + a.del))
      .slice(0, options.churnLimit ?? 12)
      .map((t) => ({ ...ref(t), add: t.add, del: t.del })),
    edits: tallies
      .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))
      .map((t) => ({ ...ref(t), count: t.count })),
    articles,
  };
}

/** The repository holding `contentDirectory`, read into stats. Empty outside a git checkout. */
export function readStats(
  contentDirectory: string,
  published: Map<string, PublishedNote>,
  generatedAt: string,
): ChangelogStats {
  const absContent = path.resolve(contentDirectory);
  let root: string;
  try {
    root = git(absContent, ["rev-parse", "--show-toplevel"]).trim();
  } catch {
    return buildStats([], published, { contentDir: contentDirectory, ignore: [] }, generatedAt);
  }
  let submodules: string[] = [];
  try {
    submodules = git(root, ["config", "-f", ".gitmodules", "--get-regexp", "path"])
      .trim()
      .split("\n")
      .map((line) => line.split(" ").slice(1).join(" ").trim())
      .filter(Boolean);
  } catch {
    // No submodules.
  }
  const log = git(root, [
    "-c",
    "core.quotePath=false",
    "log",
    "--reverse",
    `--format=${LOG_FORMAT}`,
    "--numstat",
    "--summary",
    "-M",
  ]);
  const contentDir = path.relative(root, absContent).split(path.sep).join("/");
  return buildStats(
    parseNumstatLog(log),
    published,
    { contentDir, ignore: submodules },
    generatedAt,
  );
}
