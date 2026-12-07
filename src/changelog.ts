import path from "node:path";
import fs from "node:fs/promises";
import type { Element, Root } from "hast";
import type { VFile } from "vfile";
import type {
  BuildCtx,
  FilePath,
  ProcessedContent,
  QuartzEmitterPlugin,
  QuartzTransformerPlugin,
} from "@quartz-community/types";
import type { ChangelogOptions } from "./types";
import { readChangelog } from "./util/git-changelog";
import { readStats } from "./util/git-stats";
import {
  CHANGELOG_DIR,
  type PublishedNote,
  pageFileName,
  paginate,
  toChangelogItems,
} from "./util/changelog-pages";
import style from "./components/styles/changelog.scss";
import statsStyle from "./components/styles/changelog-stats.scss";
// @ts-expect-error inline script is bundled as text
import script from "./components/scripts/changelog.inline.ts";
// @ts-expect-error inline script is bundled as text
import statsScript from "./components/scripts/changelog-stats.inline.ts";

const defaults: ChangelogOptions = { changelogPageSize: 40 };
const STATS_FILE = "stats.json";

const pathToRoot = (slug: string) => {
  const depth = slug.split("/").length - 1;
  return depth ? "../".repeat(depth) : "./";
};

const mount = (slug: string): Element => ({
  type: "element",
  tagName: "div",
  properties: {
    className: ["gs-clog"],
    dataGsChangelog: `${pathToRoot(slug)}${CHANGELOG_DIR}/index.json`,
    dataGsChangelogStats: `${pathToRoot(slug)}${CHANGELOG_DIR}/${STATS_FILE}`,
    ariaLive: "polite",
  },
  children: [
    {
      type: "element",
      tagName: "p",
      properties: { className: ["gs-clog-status"] },
      children: [{ type: "text", value: "Reading the history…" }],
    },
  ],
});

export const GitChangelog: QuartzTransformerPlugin<Partial<ChangelogOptions>> = () => ({
  name: "GitChangelog",
  htmlPlugins: () => [
    () => (tree: Root, file: VFile) => {
      const frontmatter = file.data.frontmatter as { view?: unknown } | undefined;
      if (frontmatter?.view !== "git") return;
      tree.children.push(mount(String(file.data.slug ?? "")));
    },
  ],
  externalResources: () => ({
    css: [
      { content: style, inline: true },
      { content: statsStyle, inline: true },
    ],
    js: [
      { script, loadTime: "afterDOMReady", contentType: "inline" },
      { script: statsScript, loadTime: "afterDOMReady", contentType: "inline" },
    ],
  }),
});

const publishedNotes = (content: ProcessedContent[]) =>
  new Map<string, PublishedNote>(
    content
      .map(([, file]) => file.data)
      .filter((data) => data.relativePath && data.slug)
      .map((data) => [
        String(data.relativePath),
        {
          slug: String(data.slug),
          title: String(data.frontmatter?.title ?? data.slug),
        },
      ]),
  );

export const GitChangelogPages: QuartzEmitterPlugin<Partial<ChangelogOptions>> = (userOptions) => {
  const options = { ...defaults, ...userOptions };

  const emit = async (ctx: BuildCtx, content: ProcessedContent[]): Promise<FilePath[]> => {
    const changelog = readChangelog(ctx.argv.directory);
    if (options.changelogRepoUrl === false) delete changelog.repoUrl;
    else if (options.changelogRepoUrl)
      changelog.repoUrl = options.changelogRepoUrl.replace(/\/$/, "");

    const published = publishedNotes(content);
    const generatedAt = new Date().toISOString();
    const items = toChangelogItems(changelog, published);
    const { index, pages } = paginate(items, options.changelogPageSize, generatedAt);

    const dir = path.join(ctx.argv.output, CHANGELOG_DIR);
    await fs.mkdir(dir, { recursive: true });
    const files: [string, unknown][] = [
      ["index.json", index],
      [STATS_FILE, readStats(ctx.argv.directory, published, generatedAt)],
      ...pages.map((p): [string, unknown] => [pageFileName(p.page), p]),
    ];
    return Promise.all(
      files.map(async ([name, data]) => {
        const out = path.join(dir, name);
        await fs.writeFile(out, JSON.stringify(data));
        return out as FilePath;
      }),
    );
  };

  return {
    name: "GitChangelogPages",
    emit: (ctx, content) => emit(ctx, content),
    partialEmit: (ctx, content) => emit(ctx, content),
  };
};
