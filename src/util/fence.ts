import type { PhrasingContent, Root as MdRoot } from "mdast";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";

export type Fields = Record<string, string | string[]>;

/** A scalar with its quotes or trailing ` # comment` removed. */
const scalar = (raw: string) => {
  const v = raw.trim();
  const q = v[0];
  if (q === '"' || q === "'") {
    const end = v.indexOf(q, 1);
    if (end > 0) {
      const inner = v.slice(1, end);
      return q === '"' ? inner.replace(/\\"/g, '"') : inner.replace(/''/g, "'");
    }
  }
  return v.replace(/(^|\s)#.*$/, "").trim();
};

/**
 * Reads a fence's fields. It looks like YAML but is read leniently, line by line: values are
 * markdown, and markdown such as `**Title**` is not valid YAML. `key: value` lines, `- item`
 * lists under a key, `[a, b]` flow lists, quoted values and `# comments` are understood.
 */
export function parseFence(source: string): Fields {
  const out: Fields = {};
  let key: string | null = null;
  for (const line of source.split(/\r?\n/)) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const item = line.match(/^\s*-(?:\s+(.*))?$/);
    if (item && key) {
      const cur = out[key];
      const list = Array.isArray(cur) ? cur : cur ? [cur] : [];
      const v = scalar(item[1] ?? "");
      if (v) list.push(v);
      out[key] = list;
      continue;
    }
    const kv = /^\S/.test(line) ? line.match(/^([A-Za-z_][\w-]*)\s*:(?:\s+(.*))?$/) : null;
    if (kv) {
      key = kv[1]!.toLowerCase();
      const v = scalar(kv[2] ?? "");
      const flow = v.startsWith("[") && v.endsWith("]") && !v.startsWith("[[") && !v.includes("](");
      out[key] = flow ? v.slice(1, -1).split(",").map(scalar).filter(Boolean) : v;
      continue;
    }
    // A folded continuation of the last value.
    if (key) {
      const cur = out[key];
      const more = scalar(line);
      if (Array.isArray(cur) && cur.length) cur[cur.length - 1] += ` ${more}`;
      else if (!Array.isArray(cur)) out[key] = `${cur ?? ""} ${more}`.trim();
    }
  }
  return out;
}

const markdown = unified().use(remarkParse).use(remarkGfm);

/** A field's markdown as inline nodes. */
export const inline = (src: string): PhrasingContent[] => {
  const root = markdown.parse(src) as MdRoot;
  const nodes = root.children.flatMap((n) =>
    n.type === "paragraph" || n.type === "heading" ? n.children : [],
  );
  return nodes.length ? nodes : [{ type: "text", value: src }];
};

type AnyNode = { type: string; value?: string; alt?: string | null; children?: AnyNode[] };
const toText = (nodes: AnyNode[]): string =>
  nodes
    .map((n) => (n.type === "image" ? (n.alt ?? "") : (n.value ?? toText(n.children ?? []))))
    .join("");

/** Plain text of a field's markdown. */
export const plain = (src: string) => toText(inline(src) as AnyNode[]).trim();
