vi.mock("../src/components/scripts/links.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/styles/links.scss", () => ({ default: "" }));
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { Root as MdRoot } from "mdast";
import type { Element, Root } from "hast";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { VFile } from "vfile";
import {
  fromFence,
  fromItem,
  kindOf,
  noLabel,
  noteInline,
  notePlain,
  readCreated,
  readDate,
  remarkLinks,
} from "../src/links";
import { parseAdded } from "../src/util/git-added";

const render = async (
  markdown: string,
  frontmatter: Record<string, unknown> = { view: "links", title: "Links" },
) => {
  const file = new VFile(markdown);
  file.data = { slug: "links", relativePath: "links.md", frontmatter } as unknown as VFile["data"];
  const processor = unified()
    .use(remarkParse)
    .use(remarkLinks, { gitTimes: false })
    .use(remarkRehype);
  const md = processor.parse(file) as MdRoot;
  return (await processor.run(md, file)) as Root;
};
const findAll = (node: Root | Element, test: (e: Element) => boolean, out: Element[] = []) => {
  for (const child of node.children) {
    if (child.type !== "element") continue;
    if (test(child)) out.push(child);
    findAll(child, test, out);
  }
  return out;
};
const hasClass = (cls: string) => (e: Element) =>
  Array.isArray(e.properties.className) && e.properties.className.includes(cls);
const text = (e: Element | Root): string =>
  e.children
    .map((c) => (c.type === "text" ? c.value : c.type === "element" ? text(c) : ""))
    .join("");
const json = (tree: Root) => {
  const script = findAll(tree, (e) => e.tagName === "script")[0]!;
  return JSON.parse(text(script)) as {
    id: string;
    no: number;
    dn: number;
    title: string;
    tags: string[];
    day?: string;
    pin?: boolean;
    note?: string;
  }[];
};

describe("list items", () => {
  it("reads `Title -- url`", () => {
    const d = fromItem(
      "1. A quantum state of mitochondria -- https://www.biorxiv.org/content/x",
      "2026-10-07",
      0,
    )!;
    expect(d.title).toBe("A quantum state of mitochondria");
    expect(d.url).toBe("https://www.biorxiv.org/content/x");
    expect(d.note).toBeUndefined();
  });
  it("reads `url -- Title`, keeping an en dash inside the title", () => {
    const d = fromItem(
      "39. https://arxiv.org/pdf/2206.05831 -- Learning without neurons – in systems",
      undefined,
      0,
    )!;
    expect(d.title).toBe("Learning without neurons – in systems");
  });
  it("reads `Title -- url ;;tags;; note`, continuation lines and a pin", () => {
    const d = fromItem(
      "- 📌 Digital physics -- https://en.wikipedia.org/wiki/Digital_physics ;;physics,Philosophy,blahblah blah;; Look **further**\n  into this set of varieties",
      "2026-10-08",
      3,
    )!;
    expect(d).toMatchObject({
      title: "Digital physics",
      url: "https://en.wikipedia.org/wiki/Digital_physics",
      tags: ["physics", "philosophy", "blahblah-blah"],
      pinned: true,
      order: 3,
      note: "Look **further** into this set of varieties",
    });
  });
  it("reads a note on an untitled link, and keeps #hashes in notes as text", () => {
    expect(fromItem("1. https://a.org/x ;;;; see #3 first", undefined, 0)).toMatchObject({
      title: undefined,
      tags: [],
      note: "see #3 first",
    });
    expect(fromItem("1. https://a.org/x ;;graphs;;", undefined, 0)).toMatchObject({
      title: undefined,
      tags: ["graphs"],
      note: undefined,
    });
  });
  it("trims sentence punctuation from a bare URL but keeps balanced parentheses", () => {
    expect(fromItem("1. https://en.wikipedia.org/wiki/Praxis_(process)", undefined, 0)!.url).toBe(
      "https://en.wikipedia.org/wiki/Praxis_(process)",
    );
    expect(fromItem("1. see https://example.org/a?", undefined, 0)!.url).toBe(
      "https://example.org/a",
    );
  });
  it("skips an item without a URL", () => {
    expect(fromItem("46. ", undefined, 0)).toBeUndefined();
  });
});

describe("fences", () => {
  it("reads the documented fields, ignoring comments and placeholders", () => {
    const d = fromFence(
      `title: Digital Physics # titles are optional
note: One day I should look further  # notes are optional
url: https://en.wikipedia.org/wiki/Digital_physics
tags:
 - physics
 - philosophy
pin: true # defaults to false
created: {DATETIME}`,
      "2026-10-08",
      0,
    );
    expect(d).toMatchObject({
      title: "Digital Physics",
      note: "One day I should look further",
      tags: ["physics", "philosophy"],
      pinned: true,
      day: "2026-10-08",
      created: undefined,
    });
  });
  it("takes its day from `created`", () => {
    const d = fromFence("url: https://a.org\ncreated: 2026-10-09T08:15", "2026-10-08", 0);
    expect(d).toMatchObject({ day: "2026-10-09", created: "2026-10-09T08:15:00" });
  });
  it("needs a url", () => {
    expect(fromFence("title: nothing", undefined, 0)).toBeInstanceOf(Error);
  });
});

describe("dates and kinds", () => {
  it("reads heading dates in several hands", () => {
    expect(readDate("October 5, 2026 🎉")).toEqual({ day: "2026-10-05", rest: "🎉" });
    expect(readDate("5 Oct 2026")?.day).toBe("2026-10-05");
    expect(readDate("2026-1-2")?.day).toBe("2026-01-02");
    expect(readDate("The Library")).toBeUndefined();
    expect(readCreated("2026-10-08 9:04")).toBe("2026-10-08T09:04:00");
  });
  it("infers kinds from URLs", () => {
    expect(kindOf("https://arxiv.org/abs/1")).toBe("Preprint");
    expect(kindOf("https://www.nature.com/articles/x")).toBe("Paper");
    expect(kindOf("https://example.org/file.pdf")).toBe("Document");
    expect(kindOf("https://en.wikipedia.org/wiki/X")).toBe("Encyclopedia");
  });
  it("pads numbers to the index's width", () => {
    expect(noLabel(7, 40)).toBe("07");
    expect(noLabel(7, 155)).toBe("007");
  });
});

describe("notes", () => {
  const shape = (s: string) =>
    JSON.parse(
      JSON.stringify(noteInline(s), (k, v) => (k === "position" ? undefined : v)),
    ) as unknown;
  it("reads bold, bold italic, italic, underline, strikethrough and code", () => {
    expect(shape("***a*** **b** *c* _d_ __e__ ~~f~~ `g*h`")).toEqual([
      {
        type: "strong",
        children: [{ type: "emphasis", children: [{ type: "text", value: "a" }] }],
      },
      { type: "text", value: " " },
      { type: "strong", children: [{ type: "text", value: "b" }] },
      { type: "text", value: " " },
      { type: "emphasis", children: [{ type: "text", value: "c" }] },
      { type: "text", value: " " },
      { type: "emphasis", children: [{ type: "text", value: "d" }] },
      { type: "text", value: " " },
      { type: "emphasis", data: { hName: "u" }, children: [{ type: "text", value: "e" }] },
      { type: "text", value: " " },
      { type: "delete", children: [{ type: "text", value: "f" }] },
      { type: "text", value: " " },
      { type: "inlineCode", value: "g*h" },
    ]);
  });
  it("reads markdown links and wikilinks", () => {
    expect(
      shape(
        'see [the **site**](/) and [x](https://a.b/c_(d) "T"), [[Some Note]], [[a/b#Two Words|B]]',
      ),
    ).toEqual([
      { type: "text", value: "see " },
      {
        type: "link",
        url: "/",
        title: null,
        children: [
          { type: "text", value: "the " },
          { type: "strong", children: [{ type: "text", value: "site" }] },
        ],
      },
      { type: "text", value: " and " },
      {
        type: "link",
        url: "https://a.b/c_(d)",
        title: "T",
        children: [{ type: "text", value: "x" }],
      },
      { type: "text", value: ", " },
      { type: "link", url: "Some Note", children: [{ type: "text", value: "Some Note" }] },
      { type: "text", value: ", " },
      { type: "link", url: "a/b#two-words", children: [{ type: "text", value: "B" }] },
    ]);
    expect(notePlain("[[x#^blk]] [y]() \\[z](w)")).toBe("x > ^blk [y]() [z](w)");
  });
  it("leaves everything else as text", () => {
    expect(notePlain("snake_case_name, 2 * 3 * 4, [a] (https://b.c) <b>x</b> \\*lit*")).toBe(
      "snake_case_name, 2 * 3 * 4, [a] (https://b.c) <b>x</b> *lit*",
    );
    expect(notePlain("**a *b* c**")).toBe("a b c");
  });
});

describe("git times", () => {
  it("dates each URL by the first commit that added it", () => {
    const log = [
      "GS-ADDED\t2026-10-05T09:00:00-04:00",
      "",
      "diff --git a/links.md b/links.md",
      "+++ b/links.md",
      "+1. https://a.org/x",
      "+2. [Praxis](https://en.wikipedia.org/wiki/Praxis_(process))",
      "GS-ADDED\t2026-10-07T10:04:00-04:00",
      "-1. https://a.org/x",
      "+1. Title -- https://a.org/x ;;t;;",
      "+2. https://b.org/y.",
    ].join("\n");
    const added = parseAdded(log);
    expect(added.get("https://a.org/x")).toBe("2026-10-05T09:00:00-04:00");
    expect(added.get("https://en.wikipedia.org/wiki/Praxis_(process)")).toBe(
      "2026-10-05T09:00:00-04:00",
    );
    expect(added.get("https://b.org/y")).toBe("2026-10-07T10:04:00-04:00");
  });
});

describe("remarkLinks", () => {
  const NOTE = `> [!info] Exploring hyperspace
> In no particular order.

---

## October 7, 2026

1. A quantum state -- https://www.biorxiv.org/content/a ;;quantum,biology;;
2. https://en.wikipedia.org/wiki/Digital_physics ;;physics;; A __partial__ note

## October 5, 2026 🎉

**2 links** to celebrate.

1. https://knowm.org/ahah-computing/
2. https://graphsociety.org/

\`\`\`yml link
url: https://en.wikipedia.org/wiki/Spin_network
title: Spin network
note: Graphs all the way down
tags: [physics, graphs]
pin: true
\`\`\`

## Appendix

Kept after the index.`;

  it("files every link into one mount, numbered down the index and up each day", async () => {
    const tree = await render(NOTE);
    const mounts = findAll(tree, (e) => e.properties.dataGsLinks !== undefined);
    expect(mounts).toHaveLength(1);
    const data = json(tree);
    expect(data).toHaveLength(5);
    const byTitle = Object.fromEntries(data.map((l) => [l.title, l]));
    expect(data.map((l) => [l.title, l.no, l.dn])).toEqual([
      ["A quantum state", 5, 1],
      ["https://en.wikipedia.org/wiki/Digital_physics", 4, 2],
      ["https://knowm.org/ahah-computing/", 3, 1],
      ["https://graphsociety.org/", 2, 2],
      ["Spin network", 1, 3],
    ]);
    expect(byTitle["https://en.wikipedia.org/wiki/Digital_physics"]!.note).toBe("A partial note");
    expect(findAll(tree, (e) => e.tagName === "u").map(text)).toEqual(["partial"]);
    expect(byTitle["Spin network"]).toMatchObject({
      pin: true,
      tags: ["physics", "graphs"],
      day: "2026-10-05",
    });
    expect(byTitle["https://en.wikipedia.org/wiki/Digital_physics"]!.tags).toEqual(["physics"]);
    const days = findAll(tree, (e) => e.tagName === "div" && hasClass("lk-day")(e)).map(
      (e) => e.properties.dataDay,
    );
    expect(days).toEqual([undefined, "2026-10-07", "2026-10-05"]);
  });

  it("keeps the introduction above the index, day remarks, and what follows another heading", async () => {
    const tree = await render(NOTE);
    const tops = tree.children.filter((c): c is Element => c.type === "element");
    expect(text(tops[0]!)).toContain("Exploring hyperspace");
    expect(tops[1]!.properties.dataGsLinks).toBeDefined();
    expect(findAll(tree, hasClass("lk-hero"))).toHaveLength(0);
    expect(findAll(tree, hasClass("lk-locked"))).toHaveLength(0);
    expect(text(findAll(tree, hasClass("lk-remark"))[0]!)).toContain("2 links to celebrate.");
    expect(findAll(tree, hasClass("lk-mark")).map(text)).toEqual(["🎉"]);
    const last = tree.children.filter((c) => c.type === "element").pop() as Element;
    expect(text(last)).toBe("Kept after the index.");
    expect(findAll(tree, (e) => e.tagName === "h2").map(text)).toEqual(["Appendix"]);
  });

  it("puts pinned specimens in their own group, once", async () => {
    const tree = await render(NOTE);
    const pinned = findAll(tree, (e) => e.properties.dataGroup === "pinned")[0]!;
    expect(findAll(pinned, hasClass("lk-spec"))).toHaveLength(1);
    expect(findAll(tree, hasClass("lk-spec"))).toHaveLength(5);
  });

  it("leaves notes without `view: links` alone", async () => {
    const tree = await render(NOTE, { title: "Links" });
    expect(findAll(tree, hasClass("gs-links"))).toHaveLength(0);
  });

  it("files the site's own links note", async () => {
    const file = path.resolve(__dirname, "../../content/links.md");
    if (!fs.existsSync(file)) return;
    const body = fs
      .readFileSync(file, "utf8")
      .replace(/^---\n[\s\S]*?\n---\n/, "")
      .trim();
    const tree = await render(body);
    const data = json(tree);
    expect(data.length).toBeGreaterThan(100);
    expect(new Set(data.map((l) => l.id)).size).toBe(data.length);
    expect(data.every((l) => l.day)).toBe(true);
  });
});
