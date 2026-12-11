vi.mock("../src/components/scripts/skills.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/styles/skills.scss", () => ({ default: "" }));
import { describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import type { Root as MdRoot } from "mdast";
import type { Element, Root } from "hast";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { VFile } from "vfile";
import { parseSkillTree, remarkSkillTree } from "../src/skills";

const render = (markdown: string, view = "skills", slug = "skill-tree") => {
  const file = new VFile(markdown);
  file.data = {
    frontmatter: { view },
    slug,
    relativePath: "skill-tree.md",
  } as unknown as VFile["data"];
  const processor = unified().use(remarkParse).use(remarkSkillTree).use(remarkRehype);
  const md = processor.parse(file) as MdRoot;
  return processor.runSync(md, file) as Root;
};
const find = (node: Root | Element, test: (e: Element) => boolean): Element | undefined => {
  for (const child of node.children) {
    if (child.type !== "element") continue;
    if (test(child)) return child;
    const hit = find(child, test);
    if (hit) return hit;
  }
};
const treeData = (root: Root) =>
  find(root, (e) => e.tagName === "script" && e.properties.id === "tree-data");

const fence = (body: string, info = "json skill-tree") => "```" + info + "\n" + body + "\n```\n";
const small = JSON.stringify({
  meta: { ref: "T-1" },
  trunk: { id: "t", name: "Trunk </script>", children: [{ id: "a", name: "A" }] },
});

describe("skill tree", () => {
  it("swaps the ```json skill-tree fence for a mount carrying the tree", () => {
    const root = render(fence(small), "skills", "notes/skill-tree");
    const mount = find(root, (e) => "dataGsSkills" in e.properties)!;
    expect(mount.properties.dataRoot).toBe("../");
    const script = treeData(root)!;
    expect(script.properties.type).toBe("application/json");
    const json = (script.children[0] as { value: string }).value;
    expect(json).not.toContain("</script>");
    expect(JSON.parse(json).trunk.name).toBe("Trunk </script>");
    expect(find(root, (e) => e.tagName === "pre")).toBeUndefined();
  });

  it("renders fullscreen trees with the same data and an opt-in layout class", () => {
    const regular = render(fence(small));
    const fullscreen = render(fence(small), "skills-fullscreen");
    expect(treeData(fullscreen)).toEqual(treeData(regular));
    expect(find(fullscreen, (e) => "dataGsSkills" in e.properties)?.properties.className).toContain(
      "gs-skills-fullscreen",
    );
    expect(
      find(regular, (e) => "dataGsSkills" in e.properties)?.properties.className,
    ).not.toContain("gs-skills-fullscreen");
    expect(find(fullscreen, (e) => e.tagName === "pre")).toBeUndefined();
  });

  it("accepts a bare ```skill-tree fence too", () => {
    expect(treeData(render(fence(small, "skill-tree")))).toBeDefined();
  });

  it("leaves other notes and other JSON fences alone", () => {
    expect(treeData(render(fence(small), "content"))).toBeUndefined();
    expect(treeData(render(fence(small, "json")))).toBeUndefined();
  });

  it("says what is wrong instead of drawing a broken tree", () => {
    const root = render(fence("[{}, todo...]"));
    expect(treeData(root)).toBeUndefined();
    expect(
      find(root, (e) => String(e.properties.className).includes("gs-skills-error")),
    ).toBeDefined();
    expect(
      parseSkillTree('{"trunk":{"id":"a","name":"A","children":[{"id":"a","name":"B"}]}}'),
    ).toEqual(new Error("duplicate ids: a"));
  });

  // The note is the site's, which Graphcraft's own CI does not check out.
  const siteTree = new URL("../../content/skill-tree.md", import.meta.url);
  it.runIf(fs.existsSync(siteTree))(
    "parses the site's own tree, with every `requires` pointing at a skill",
    () => {
      const note = fs.readFileSync(siteTree, "utf8");
      const json = /```json skill-tree\n([\s\S]*?)\n```/.exec(note)?.[1] ?? "";
      const tree = parseSkillTree(json);
      if (tree instanceof Error) throw tree;
      const ids = new Set<string>();
      const requires: string[] = [];
      const walk = (n: { id: string; requires?: string[]; children?: unknown[] }) => {
        ids.add(n.id);
        requires.push(...(n.requires ?? []));
        (n.children as (typeof n)[] | undefined)?.forEach(walk);
      };
      walk(tree.trunk);
      tree.roots?.forEach(walk);
      expect(requires.filter((id) => !ids.has(id))).toEqual([]);
      expect(treeData(render(note.replace(/^---[\s\S]*?---\n/, "")))).toBeDefined();
    },
  );
});
