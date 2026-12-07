import type { Code, Root as MdRoot } from "mdast";
import type { VFile } from "vfile";
import { parseFence } from "./util/fence";

// The landing page's programme: the lines of inquiry it lists, kept in the homepage note
// (content/index.md) in a ```yml programme fence rather than in the component. The fence is
// lifted out of the note into `file.data.programme`, which HomeHero renders.

export const PROGRAMME_TAG = "programme";

/** ```yml programme (the form the note uses), or a bare ```programme. */
export const isProgrammeFence = (node: Code) =>
  node.lang === PROGRAMME_TAG ||
  ((node.lang === "yml" || node.lang === "yaml") &&
    (node.meta ?? "").split(/\s+/).includes(PROGRAMME_TAG));

/** One line of inquiry: what it asks, how far it has got (an index into the ladder), what would move it on. */
export type ProgrammeLine = {
  id: string;
  title: string;
  question: string;
  stage: number;
  next: string;
};

declare module "vfile" {
  interface DataMap {
    programme: ProgrammeLine[];
  }
}

const field = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value.join(" ") : (value ?? "")).trim();

/**
 * Reads the fence: a YAML list of mappings (`- id: …` then indented `key: value` lines).
 * Each item is dedented and read with the lenient fence reader.
 */
export function parseProgramme(source: string): ProgrammeLine[] {
  const items: string[][] = [];
  for (const line of source.split(/\r?\n/)) {
    const start = line.match(/^-\s+(.*)$/);
    if (start) items.push([start[1]!]);
    else if (items.length) items[items.length - 1]!.push(line.replace(/^\s{1,2}/, ""));
  }
  return items.map((lines) => {
    const f = parseFence(lines.join("\n"));
    const stage = Number.parseInt(field(f.stage), 10);
    return {
      id: field(f.id),
      title: field(f.title),
      question: field(f.question),
      stage: Number.isFinite(stage) && stage >= 0 ? stage : 0,
      next: field(f.next),
    };
  });
}

/** In the homepage (`view: home`), moves the ```yml programme fence into `file.data.programme`. */
export const remarkProgramme = () => (tree: MdRoot, file: VFile) => {
  const frontmatter = file.data.frontmatter as { view?: unknown } | undefined;
  if (frontmatter?.view !== "home") return;
  const lines: ProgrammeLine[] = [];
  tree.children = tree.children.filter((node) => {
    if (node.type !== "code" || !isProgrammeFence(node as Code)) return true;
    lines.push(...parseProgramme((node as Code).value));
    return false;
  });
  file.data.programme = lines;
};
