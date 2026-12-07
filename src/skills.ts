import type { Code, Paragraph, Root as MdRoot, RootContent } from "mdast";
import type { Element, ElementContent } from "hast";
import type { VFile } from "vfile";
import type { QuartzTransformerPlugin } from "@quartz-community/types";
import style from "./components/styles/skills.scss";
// @ts-expect-error inline script is bundled as text
import script from "./components/scripts/skills.inline.ts";

// `view: skills` — the skill tree, an engraved botanical plate drawn on a canvas. The tree is
// one JSON object kept in the note itself, in a ```json skill-tree fence. The fence is
// swapped for a mount holding the JSON in <script id="tree-data">, which the client script
// draws from, plus a plain outline of the skills for readers and search that never see the
// canvas.

export const SKILL_TREE_TAG = "skill-tree";

/** ```json skill-tree (the form the note uses), or a bare ```skill-tree. */
export const isSkillTreeFence = (node: Code) =>
  node.lang === SKILL_TREE_TAG ||
  (node.lang === "json" && (node.meta ?? "").split(/\s+/).includes(SKILL_TREE_TAG));

export type SkillNode = {
  id: string;
  name: string;
  glyph?: string;
  code?: string;
  cost?: number;
  summary?: string;
  status?: "mastered" | "learning" | "locked";
  progress?: number;
  note?: string;
  requires?: string[];
  leader?: boolean;
  capstone?: boolean;
  children?: SkillNode[];
};

export type SkillTree = {
  meta?: { title?: string; ref?: string; points?: number; motto?: string };
  trunk: SkillNode;
  roots?: SkillNode[];
};

const isNode = (value: unknown): value is SkillNode =>
  !!value &&
  typeof value === "object" &&
  typeof (value as SkillNode).id === "string" &&
  typeof (value as SkillNode).name === "string";

/** Parses a fence's JSON into a tree, or says what is wrong with it. */
export function parseSkillTree(source: string): SkillTree | Error {
  let value: unknown;
  try {
    value = JSON.parse(source);
  } catch (error) {
    return new Error(`not valid JSON (${(error as Error).message})`);
  }
  const tree = value as SkillTree;
  if (!tree || typeof tree !== "object" || !isNode(tree.trunk))
    return new Error("expected an object with a `trunk` node (each node needs `id` and `name`)");
  const seen = new Set<string>();
  const dupes = new Set<string>();
  const walk = (node: SkillNode): void => {
    if (seen.has(node.id)) dupes.add(node.id);
    seen.add(node.id);
    (node.children ?? []).forEach((child) => isNode(child) && walk(child));
  };
  walk(tree.trunk);
  (tree.roots ?? []).forEach((root) => isNode(root) && walk(root));
  if (dupes.size) return new Error(`duplicate ids: ${[...dupes].join(", ")}`);
  return tree;
}

const h = (
  tagName: string,
  properties: Element["properties"],
  children: ElementContent[] = [],
): Element => ({ type: "element", tagName, properties, children });
const text = (value: string): ElementContent => ({ type: "text", value });

const outline = (nodes: SkillNode[]): Element =>
  h(
    "ul",
    {},
    nodes.map((node) =>
      h("li", {}, [
        h("strong", {}, [text(node.name)]),
        ...(node.summary ? [text(` — ${node.summary}`)] : []),
        ...(node.children?.length ? [outline(node.children)] : []),
      ]),
    ),
  );

/** `./`, `../`, … from a note's slug back to the site root, for links to skills' notes. */
const pathToRoot = (slug: string) => {
  const depth = slug.split("/").length - 1;
  return depth ? "../".repeat(depth) : "./";
};

/** The mount the client script draws into: the tree as JSON, and an outline of it. */
export function skillTreeMount(tree: SkillTree, slug = "", fullscreen = false): Element {
  // `<` escaped so no string in the tree can close the script element early.
  const json = JSON.stringify(tree).replace(/</g, "\\u003c");
  return h(
    "div",
    {
      className: fullscreen ? ["gs-skills", "gs-skills-fullscreen"] : ["gs-skills"],
      dataGsSkills: "",
      dataRoot: pathToRoot(slug),
    },
    [
      h("script", { type: "application/json", id: "tree-data" }, [text(json)]),
      h("div", { className: ["sk-outline"] }, [
        h("p", {}, [text(tree.meta?.title ?? "Skill tree")]),
        h("p", {}, [text("Foundations")]),
        outline(tree.roots ?? []),
        h("p", {}, [text("Tree")]),
        outline([tree.trunk]),
      ]),
    ],
  );
}

const errorMount = (message: string): Element =>
  h("p", { className: ["gs-skills-error"] }, [text(`skill-tree: ${message}`)]);

/** mdast node that remark-rehype turns into the given hast element. */
const asMdast = (element: Element): Paragraph => ({
  type: "paragraph",
  children: [],
  data: {
    hName: element.tagName,
    hProperties: element.properties,
    hChildren: element.children,
  } as Paragraph["data"],
});

/**
 * In a note set to `view: skills` or `view: skills-fullscreen`, replaces the ```json skill-tree fence with the tree's
 * mount. A skills note without one gets a notice saying where the tree goes.
 */
export const remarkSkillTree = () => (tree: MdRoot, file: VFile) => {
  const frontmatter = file.data.frontmatter as { view?: unknown } | undefined;
  const fullscreen = frontmatter?.view === "skills-fullscreen";
  if (frontmatter?.view !== "skills" && !fullscreen) return;
  const where = String(file.data.relativePath ?? file.data.slug ?? "");
  let found = false;
  tree.children = tree.children.map((node): RootContent => {
    if (node.type !== "code" || !isSkillTreeFence(node as Code)) return node;
    found = true;
    const parsed = parseSkillTree((node as Code).value);
    if (parsed instanceof Error) {
      console.warn(`[graphcraft] ${where}: skill-tree ${parsed.message}`);
      return asMdast(errorMount(parsed.message));
    }
    return asMdast(skillTreeMount(parsed, String(file.data.slug ?? ""), fullscreen));
  });
  if (!found) tree.children.push(asMdast(errorMount("add the tree in a ```json skill-tree fence")));
};

/** The skill tree's remark pass, styles and script, for GraphcraftTransformer to gather. */
export const SkillTree: QuartzTransformerPlugin = () => ({
  name: "SkillTree",
  markdownPlugins: () => [remarkSkillTree],
  externalResources: () => ({
    css: [{ content: style, inline: true }],
    js: [{ script, loadTime: "afterDOMReady", contentType: "inline" }],
  }),
});
