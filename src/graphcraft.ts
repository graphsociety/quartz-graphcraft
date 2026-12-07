import type { QuartzFilterPlugin, QuartzTransformerPlugin } from "@quartz-community/types";
import type { ChangelogOptions } from "./types";
import { GitChangelog } from "./changelog";
import { SkillTree } from "./skills";
import { LinkIndex } from "./links";
import { PromptIndex } from "./prompts";
import { remarkProgramme } from "./programme";
import graphsocietyStyle from "./components/styles/graphsociety.scss";
import clearanceStyle from "./components/styles/clearance.scss";
// @ts-expect-error inline script is bundled as text
import clearanceScript from "./components/scripts/clearance.inline.ts";
import {
  excalidrawStyle,
  excalidrawTextTransform,
  isDrawingFile,
  rehypeExcalidraw,
} from "./excalidraw";


export const GraphcraftTransformer: QuartzTransformerPlugin<Partial<ChangelogOptions>> = (
  options,
) => {
  const changelog = GitChangelog(options);
  const skills = SkillTree();
  const links = LinkIndex({});
  const prompts = PromptIndex();
  return {
    name: "GraphcraftTransformer",
    textTransform: (_ctx, src) => excalidrawTextTransform(src),
    markdownPlugins: (ctx) => [
      ...skills.markdownPlugins!(ctx),
      ...links.markdownPlugins!(ctx),
      ...prompts.markdownPlugins!(ctx),
      remarkProgramme,
    ],
    htmlPlugins: (ctx) => [...changelog.htmlPlugins!(ctx), rehypeExcalidraw(ctx.argv.directory)],
    externalResources: (ctx) => {
      const own = changelog.externalResources?.(ctx) ?? {};
      const tree = skills.externalResources?.(ctx) ?? {};
      const index = links.externalResources?.(ctx) ?? {};
      const prompt = prompts.externalResources?.(ctx) ?? {};
      return {
        ...own,
        css: [
          // The `graphsociety` frame's shell, notes and Chat. Unlayered and ahead of the rest,
          // where it sat when quartz/styles/custom.scss imported it.
          { content: graphsocietyStyle, inline: true },
          ...(own.css ?? []),
          ...(tree.css ?? []),
          ...(index.css ?? []),
          ...(prompt.css ?? []),
          { content: excalidrawStyle, inline: true },
          // The user button's Clearance popover, on every page.
          { content: clearanceStyle, inline: true },
        ],
        js: [
          ...(own.js ?? []),
          ...(tree.js ?? []),
          ...(index.js ?? []),
          ...(prompt.js ?? []),
          { script: clearanceScript, loadTime: "afterDOMReady", contentType: "inline" },
        ],
      };
    },
  };
};

/** Keeps Excalidraw drawing files off the site: they are sources for embeds, not pages. */
export const GraphcraftFilter: QuartzFilterPlugin = () => ({
  name: "GraphcraftFilter",
  shouldPublish: (_ctx, [, file]) =>
    !isDrawingFile(
      String(file.data.relativePath ?? file.data.filePath ?? ""),
      file.data.frontmatter as Record<string, unknown> | undefined,
    ),
});
