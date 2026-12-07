import type { ChangelogEntry, FileStatus, Notice, RepoChangelog } from "./git-changelog";

// The changelog as the site publishes it: entries cut into numbered JSON pages under
// `static/changelog/`, with an index describing them. Only published notes are named, with
// their page and edit URLs; drafts, private notes and raw assets are only counted, so the
// public JSON never leaks what isn't on the site.

export const CHANGELOG_DIR = "static/changelog";

export type ChangelogFile = {
  status: FileStatus;
  title: string;
  /** The note's slug, relative to the site root (`""` for the home page). */
  href: string;
  editUrl?: string;
};

export type ChangelogItem =
  | {
      type: "content";
      day: string;
      hash: string;
      /** The commit message, or null when the commit only touched unlisted files. */
      subject: string | null;
      commitUrl?: string;
      files: ChangelogFile[];
      unlisted: number;
      notices: Notice[];
    }
  | { type: "notice"; day: string; notices: Notice[] };

export type ChangelogIndex = {
  version: 1;
  generatedAt: string;
  total: number;
  pageSize: number;
  /** Page file names in order, newest first, relative to the index. */
  pages: string[];
};

export type ChangelogPage = { page: number; pageCount: number; items: ChangelogItem[] };

/** A published note, by its path relative to the content directory. */
export type PublishedNote = { slug: string; title: string };

const noteHref = (slug: string) => slug.replace(/(^|\/)index$/, "$1");

export function toChangelogItems(
  changelog: Pick<RepoChangelog, "entries" | "contentDir" | "repoUrl" | "branch">,
  published: Map<string, PublishedNote>,
): ChangelogItem[] {
  const { repoUrl, branch, contentDir } = changelog;
  const dir = contentDir.replace(/^\.?\/?$/, "");
  const sourcePath = (rel: string) => (dir ? `${dir}/${rel}` : rel);

  return changelog.entries.map((entry: ChangelogEntry): ChangelogItem => {
    if (entry.kind === "notice") return { type: "notice", day: entry.date, notices: entry.notices };

    const files: ChangelogFile[] = [];
    let unlisted = 0;
    for (const file of entry.files) {
      const note = published.get(file.path);
      if (!note || file.status === "deleted") {
        unlisted++;
        continue;
      }
      files.push({
        status: file.status,
        title: note.title,
        href: noteHref(note.slug),
        ...(repoUrl && {
          editUrl: `${repoUrl}/edit/${branch}/${sourcePath(file.path).split("/").map(encodeURIComponent).join("/")}`,
        }),
      });
    }

    const named = files.length > 0;
    return {
      type: "content",
      day: entry.date,
      hash: entry.hash,
      subject: named ? entry.subject : null,
      ...(repoUrl && named && { commitUrl: `${repoUrl}/commit/${entry.hash}` }),
      files,
      unlisted,
      notices: entry.notices,
    };
  });
}

export const pageFileName = (n: number) => `page-${n}.json`;

/** Cut items into pages of `pageSize` (at least one page, even when empty). */
export function paginate(
  items: ChangelogItem[],
  pageSize: number,
  generatedAt: string,
): { index: ChangelogIndex; pages: ChangelogPage[] } {
  const size = Math.max(1, Math.floor(pageSize));
  const pageCount = Math.max(1, Math.ceil(items.length / size));
  const pages = Array.from({ length: pageCount }, (_, i) => ({
    page: i + 1,
    pageCount,
    items: items.slice(i * size, (i + 1) * size),
  }));
  return {
    index: {
      version: 1,
      generatedAt,
      total: items.length,
      pageSize: size,
      pages: pages.map((p) => pageFileName(p.page)),
    },
    pages,
  };
}
