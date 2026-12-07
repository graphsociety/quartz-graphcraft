import type { Nodes } from "hast";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import { Fragment, jsx, jsxs } from "preact/jsx-runtime";
import type { ComponentChildren } from "preact";
import type {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "@quartz-community/types";
import { RecentNotes } from "@quartz-community/recent-notes";

import type { LandingPageOptions } from "../types";
import ConstructionView from "./ConstructionView";
import HomeHero from "./HomeHero";
import TextCycler from "./TextCycler";
import { Glyph, Masthead, Wordline } from "./Masthead";
// @ts-expect-error
import notesScript from "./scripts/notes.inline.ts";

export type Entry = { slug: string; frontmatter: Record<string, any> };
export const selectArchiveEntries = (files: Entry[]) =>
  files.filter(
    (e) =>
      e.frontmatter?.kind &&
      ![true, "true"].includes(e.frontmatter?.draft) &&
      ![true, "true"].includes(e.frontmatter?.unlisted) &&
      e.frontmatter?.view === "article",
  );
const label = (text: string) => <span class="label">{text}</span>;

export default ((
  options: LandingPageOptions = {
    featuredLimit: 4,
    recentLimit: 6,
    showEditorial: true,
    enableInteraction: true,
    showIntro: false,
  },
) => {
  const ConnectionRecentNotes = RecentNotes({
    title: "Recent notes",
    limit: options.recentLimit,
    showTags: false,
    hideFolderPages: true,
    hideTagPages: true,
    filter: (file) =>
      String(file.slug).startsWith("notes/") &&
      file.frontmatter?.view === "article" &&
      ![true, "true"].includes(file.frontmatter?.draft as boolean | string) &&
      ![true, "true"].includes(file.frontmatter?.unlisted as boolean | string),
  }) as QuartzComponent;
  const LandingBody: QuartzComponent = (props: QuartzComponentProps) => {
    const { fileData, allFiles, tree } = props;
    const f = fileData.frontmatter as Record<string, any>;
    const view = f.view ?? "article";
    if (view === "home") return HomeHero(props);
    if (view === "construction") return ConstructionView(props);
    const html = toJsxRuntime(tree as Nodes, {
      Fragment,
      jsx,
      jsxs,
      elementAttributeNameCase: "html",
      stylePropertyNameCase: "css",
    });
    if (view === "notes" || String(fileData.slug).startsWith("notes/")) {
      return <>todo...</>;
    }
    return (
      <div class="archive">
        <Masthead slug={String(fileData.slug)} />
        <main id="main">
          <header class="page-heading">
            {label(view === "article" ? `${f.kind} / ${f.maturity}` : "Graph Society / Archive")}
            <h1>{f.title}</h1>
            <p>{f.description}</p>
            {view === "article" && (
              <div class="article-meta">
                <span>STATUS // {f.maturity}</span>
                <span>UPDATED // {String(f.date).slice(0, 10)}</span>
                {f.stack && <span>STACK // {f.stack}</span>}
              </div>
            )}
          </header>
        </main>
        <footer class="site-footer">
          <div>
            <a class="brand" href="/" aria-label="Graph Society — home">
              <Glyph />
              <Wordline />
            </a>
            <p>Physical networks for stochastic computation.</p>
          </div>
          <div class="footer-links">
            <a href="https://github.com/graphsociety">
              GITHUB{" "}
              <span class="gs-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
            <a href="/feed.xml">
              RSS{" "}
              <span class="gs-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
            <a href="mailto:graphsociety@proton.me">
              EMAIL{" "}
              <span class="gs-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </div>
        </footer>
      </div>
    );
  };
  // TextCycler rides along so its engine (window.gsTextCycler) is on every page, including
  // the notes frame, whose explorer uses it for construction notes.
  LandingBody.css = [
    ConnectionRecentNotes.css!,
    HomeHero.css!,
    ConstructionView.css!,
    TextCycler.css,
  ]
    .flat()
    .join("\n");
  LandingBody.beforeDOMLoaded = HomeHero.beforeDOMLoaded;
  // Flat: a component's resource may itself be a list (HomeHero's is), and Quartz hashes
  // each entry as a string.
  LandingBody.afterDOMLoaded = [
    notesScript,
    HomeHero.afterDOMLoaded!,
    ConstructionView.afterDOMLoaded!,
    TextCycler.afterDOMLoaded,
    ...(options.enableInteraction ? [/* script */] : []),
  ].flat() as string[];
  return LandingBody;
}) satisfies QuartzComponentConstructor<LandingPageOptions>;
