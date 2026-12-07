import type { Code, Heading, Nodes, Paragraph, Root, RootContent } from "mdast";
import type { Properties } from "hast";
import type { QuartzTransformerPlugin } from "@quartz-community/types";
import type { VFile } from "vfile";
import { unified } from "unified";
import remarkParse from "remark-parse";
import GithubSlugger, { slug } from "github-slugger";
import { i18n } from "./i18n";
import { promptVariables, roman } from "./util/prompt-template";
import style from "./components/styles/prompts.scss";
// @ts-expect-error inline script is bundled as text
import script from "./components/scripts/prompts.inline.ts";

const text = (value: string) => ({ type: "text" as const, value });
const el = (tag: string, props: Record<string, unknown>, children: unknown[] = []): Paragraph =>
  ({ type: "paragraph", data: { hName: tag, hProperties: props }, children }) as Paragraph;
const raw = (tag: string, props: Properties, value: string): Paragraph => ({
  type: "paragraph",
  children: [],
  data: { hName: tag, hProperties: props, hChildren: [text(value)] },
});
const plain = (nodes: unknown[]): string =>
  nodes
    .map((node) => {
      const n = node as { value?: string; children?: unknown[] };
      return n.value ?? (n.children ? plain(n.children) : "");
    })
    .join("");
export const isPromptFence = (node: RootContent): node is Code =>
  node.type === "code" &&
  (node.lang === "md" || node.lang === "markdown") &&
  (node.meta ?? "").split(/\s+/).includes("prompt");

export const remarkPrompts =
  (options: { locale?: string } = {}) =>
  (tree: Root, file: VFile) => {
    if ((file.data.frontmatter as { view?: unknown } | undefined)?.view !== "prompts") return;
    const t = i18n(options.locale ?? "en-US").components.prompts;
    const intro: RootContent[] = [];
    const sections: { heading: Heading; nodes: RootContent[] }[] = [];
    const anchors = new GithubSlugger();
    let current: (typeof sections)[number] | undefined;
    for (const node of tree.children) {
      const originalAnchor =
        node.type === "heading" ? anchors.slug(plain(node.children)) : undefined;
      if (node.type === "heading" && node.depth === 2) {
        const heading = structuredClone(node);
        heading.data = {
          ...heading.data,
          hProperties: {
            ...heading.data?.hProperties,
            id: heading.data?.hProperties?.id ?? originalAnchor,
          },
        };
        // Existing hand-numbered notes get exactly one generated index.
        const first = heading.children[0];
        if (first?.type === "text") first.value = first.value.replace(/^[IVXLCDM]+[.)]\s+/i, "");
        sections.push((current = { heading, nodes: [] }));
      } else if (isPromptFence(node) && !current) {
        sections.push(
          (current = {
            heading: { type: "heading", depth: 2, children: [text(t.untitled)] },
            nodes: [node],
          }),
        );
      } else if (current) current.nodes.push(node);
      else intro.push(node);
    }
    const button = (label: string, props: Record<string, unknown> = {}) =>
      el("button", { type: "button", ...props }, [text(label)]);
    const group = (label: string, attr: string, choices: string[]) =>
      el(
        "div",
        { className: ["pr-segment"], role: "group", ariaLabel: label },
        choices.map((choice, i) =>
          button(t[choice as "grid" | "list" | "rendered" | "source"], {
            [attr]: choice,
            ariaPressed: String(i === 0),
          }),
        ),
      );
    const cards = sections.map(({ heading, nodes }, i) => {
      const title = plain(heading.children);
      const id = String(
        heading.data?.hProperties?.id ?? `prompt-${slug(title) || "untitled"}-${i + 1}`,
      );
      return el("section", { className: ["pr-card"], ariaLabelledBy: id }, [
        el("header", { className: ["pr-card-head"] }, [
          el("span", { className: ["pr-number"], ariaLabel: String(i + 1) }, [text(roman(i + 1))]),
          { ...heading, data: { hProperties: { id } } },
        ]),
        ...nodes.map((node) => {
          if (!isPromptFence(node)) return el("div", { className: ["pr-note"] }, [node]);
          const variables = promptVariables(node.value);
          // Parse only Markdown; raw HTML in prompt text must remain inert.
          const preview = unified().use(remarkParse).parse(node.value) as Root;
          const inert = (n: Nodes): Nodes =>
            n.type === "html"
              ? { type: "text", value: n.value }
              : "children" in n
                ? ({ ...n, children: n.children.map(inert) } as Nodes)
                : n;
          return el("div", { className: ["pr-prompt"] }, [
            raw("pre", { className: ["pr-source"], dataPromptSource: "" }, node.value),
            el("div", { className: ["pr-rendered"] }, preview.children.map(inert)),
            el("footer", { className: ["pr-prompt-foot"] }, [
              el("span", {}, [
                text(variables.length ? `${variables.length} ${t.variables}` : t.ready),
              ]),
              button(t.copy, { dataPromptCopy: "", dataPromptTitle: title }),
            ]),
          ]);
        }),
      ]);
    });
    tree.children = [
      ...intro,
      el(
        "div",
        {
          className: ["gs-prompts"],
          dataGsPrompts: "",
          dataLayout: "grid",
          dataPreview: "rendered",
          dataStrings: JSON.stringify(t),
        },
        [
          el("div", { className: ["pr-toolbar"] }, [
            el("span", { className: ["pr-count"] }, [
              text(`${roman(sections.length) || "0"} / ${t.index}`),
            ]),
            group(t.layout, "data-prompt-layout", ["grid", "list"]),
            group(t.preview, "data-prompt-preview", ["rendered", "source"]),
          ]),
          el("div", { className: ["pr-cards"] }, cards),
          ...(!cards.length ? [el("p", {}, [text(t.empty)])] : []),
          el("p", { className: ["pr-status"], role: "status", ariaLive: "polite" }),
        ],
      ),
    ];
  };

export const PromptIndex: QuartzTransformerPlugin = () => ({
  name: "PromptIndex",
  markdownPlugins: (ctx) => [[remarkPrompts, { locale: ctx.cfg.configuration.locale }]],
  externalResources: () => ({
    css: [{ content: style, inline: true }],
    js: [{ script, loadTime: "afterDOMReady", contentType: "inline" }],
  }),
});
