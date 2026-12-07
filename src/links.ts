import type {
  Code,
  Heading,
  List,
  ListItem,
  Paragraph,
  PhrasingContent,
  Root as MdRoot,
  RootContent,
} from "mdast";
import type { ElementContent } from "hast";
import type { VFile } from "vfile";
import { fromHtml } from "hast-util-from-html";
import { slug } from "github-slugger";
import type { QuartzTransformerPlugin } from "@quartz-community/types";
import path from "node:path";
import { parseFence, plain } from "./util/fence";
import { addedTimes } from "./util/git-added";
import style from "./components/styles/links.scss";
// @ts-expect-error inline script is bundled as text
import script from "./components/scripts/links.inline.ts";

export const LINK_TAG = "link";

export const isLinkFence = (node: Code) =>
  node.lang === LINK_TAG ||
  ((node.lang === "yml" || node.lang === "yaml") &&
    (node.meta ?? "").split(/\s+/).includes(LINK_TAG));

export type Link = {
  id: string; // 7 hex digits from the URL, made unique
  no: number; // counted down from the top of the index: the first is the largest
  dn: number; // 1… within its day, in the order the note files them
  url: string;
  title: string; // plain text
  note?: string; // markdown
  tags: string[];
  pinned: boolean;
  day?: string; // YYYY-MM-DD
  created?: string; // ISO, when given
  added?: string; // ISO: `created`, else when git first saw the URL in the note
  order: number; // page order
  domain: string;
  kind: string;
  path: string;
};

// ── Small things ────────────────────────────────────────────────────────────────────────

export const hashHex = (s: string) => {
  let h = 0x811c9dc5;
  for (const c of s) {
    h ^= c.codePointAt(0)!;
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
};

const urlOf = (u: string) => {
  try {
    return new URL(u);
  } catch {
    return null;
  }
};
export const domainOf = (u: string) => (urlOf(u)?.hostname ?? "").replace(/^www\./, "");
const dec = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};
const pathOf = (u: string) => {
  const url = urlOf(u);
  return url ? dec(url.pathname + url.search + url.hash) : u;
};

export const slugTag = (t: string) =>
  t
    .trim()
    .toLowerCase()
    .replace(/^#/, "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9/\-\s_]/g, "")
    .replace(/[\s_]+/g, "-")
    .slice(0, 40);

/** What kind of thing a link points at, by its host and file. */
export function kindOf(u: string): string {
  const h = domainOf(u);
  const p = (urlOf(u)?.pathname ?? "").toLowerCase();
  if (/arxiv|biorxiv|medrxiv|chemrxiv|ssrn|osf\.io|researchgate/.test(h)) return "Preprint";
  if (
    /doi\.org|nature\.com|science\.org|aps\.org|springer|wiley|sciencedirect|pnas|acs\.org|iop|ncbi\.nlm|pmc\.|mdpi|frontiersin|cambridge\.org|jstor|projecteuclid|rsc\.org|emerald|plos|cell\.com|elifesciences|sagepub|tandfonline|ieee/.test(
      h,
    )
  )
    return "Paper";
  if (p.endsWith(".pdf")) return "Document";
  if (/wikipedia/.test(h)) return "Encyclopedia";
  if (/wiki/.test(h)) return "Wiki";
  if (/github|gitlab|codeberg|sr\.ht/.test(h)) return "Repository";
  if (/youtube|youtu\.be|vimeo/.test(h)) return "Video";
  if (/hackaday|instructables/.test(h)) return "Build log";
  if (/substack|medium\.com|blog|^blog\.|wordpress/.test(h) || /\/(blog|posts?|p)\//.test(p))
    return "Essay";
  if (
    /quantamagazine|livescience|spectrum\.ieee|newscientist|wired|theatlantic|nytimes|guardian|aeon\.co/.test(
      h,
    )
  )
    return "Article";
  if (/twitter|x\.com|nitter|mastodon|bsky/.test(h)) return "Post";
  if (p.endsWith(".txt")) return "Text";
  return "Web page";
}

const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];
const pad = (n: number, w = 2) => String(n).padStart(w, "0");

/** A date written in a heading or a field, as YYYY-MM-DD, with what else was said beside it. */
export function readDate(text: string): { day: string; rest: string } | undefined {
  const iso = text.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso)
    return {
      day: `${iso[1]}-${pad(Number(iso[2]))}-${pad(Number(iso[3]))}`,
      rest: text.replace(iso[0], "").trim(),
    };
  const long = text.match(
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/i,
  );
  const euro = text.match(
    /\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?,?\s+(\d{4})\b/i,
  );
  const m = long
    ? { mon: long[1]!, d: long[2]!, y: long[3]!, all: long[0] }
    : euro
      ? { mon: euro[2]!, d: euro[1]!, y: euro[3]!, all: euro[0] }
      : undefined;
  if (!m) return undefined;
  const month = MONTHS.findIndex((name) => name.startsWith(m.mon.toLowerCase().slice(0, 3))) + 1;
  const day = Number(m.d);
  if (!month || day < 1 || day > 31) return undefined;
  return { day: `${m.y}-${pad(month)}-${pad(day)}`, rest: text.replace(m.all, "").trim() };
}

/** An ISO-ish timestamp from a `created:` field; undefined for a placeholder or nonsense. */
export function readCreated(v: string): string | undefined {
  const t = v.trim();
  const iso = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (iso) {
    const [, y, mo, d, h, mi, s] = iso;
    return `${y}-${pad(Number(mo))}-${pad(Number(d))}${h ? `T${pad(Number(h))}:${mi}:${s ?? "00"}` : ""}`;
  }
  return readDate(t)?.day;
}

// ── Filing ──────────────────────────────────────────────────────────────────────────────

type Draft = Omit<Link, "id" | "no" | "dn" | "added" | "domain" | "kind" | "path" | "title"> & {
  title?: string;
};

const truthy = (v: string) => /^(true|yes|y|1|on|pinned)$/i.test(v.trim());

/** A ```yml link fence's fields as a link, or why it can't be one. */
export function fromFence(source: string, day: string | undefined, order: number): Draft | Error {
  const f = parseFence(source);
  const one = (v: string | string[] | undefined) =>
    (Array.isArray(v) ? v.join(", ") : (v ?? "")).trim();
  const url = one(f.url ?? f.href ?? f.link);
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) return new Error("a link needs a `url`");
  const tagsRaw = f.tags ?? f.tag ?? [];
  const tags = (Array.isArray(tagsRaw) ? tagsRaw : tagsRaw.split(/[,\s]+/))
    .map(slugTag)
    .filter(Boolean);
  const created = readCreated(one(f.created ?? f.date ?? f.added));
  const title = one(f.title);
  const note = one(f.note ?? f.notes ?? f.description);
  return {
    url,
    title: title ? plain(title) : undefined,
    note: note || undefined,
    tags: [...new Set(tags)],
    pinned: truthy(one(f.pin ?? f.pinned)),
    day: created ? created.slice(0, 10) : day,
    created: created && created.length > 10 ? created : undefined,
    order,
  };
}

const MD_LINK = /\[([^\]]*)\]\(\s*<?(https?:\/\/[^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/i;
const ANGLE = /<(https?:\/\/[^>\s]+)>/i;
const BARE = /https?:\/\/[^\s<>]+/i;
const TAG_LIST = /;;([\s\S]*?);;/;

/** Trailing punctuation a sentence leaves on a bare URL, and a `)` it never opened. */
const trimUrl = (u: string) => {
  let url = u.replace(/[.,;:!?'"]+$/, "");
  while (url.endsWith(")") && (url.match(/\(/g) ?? []).length < (url.match(/\)/g) ?? []).length)
    url = url.slice(0, -1);
  return url;
};

export function fromItem(raw: string, day: string | undefined, order: number): Draft | undefined {
  const lines = raw
    .replace(/^\s*(?:\d+[.)]|[-*+])\s+(?:\[[ xX]\]\s+)?/, "")
    .split(/\r?\n/)
    .map((l) => l.trim());
  let head = lines[0] ?? "";
  let pinned = false;
  head = head.replace(/📌|(^|\s)!pin\b/giu, () => {
    pinned = true;
    return " ";
  });
  let title: string | undefined;
  let url: string | undefined;
  let at = -1;
  let len = 0;
  const md = head.match(MD_LINK);
  const angle = md ? null : head.match(ANGLE);
  const bare = md || angle ? null : head.match(BARE);
  if (md) {
    title = md[1]!.trim() || undefined;
    url = md[2]!;
    [at, len] = [md.index!, md[0].length];
  } else if (angle) {
    url = angle[1]!;
    [at, len] = [angle.index!, angle[0].length];
  } else if (bare) {
    url = trimUrl(bare[0]);
    [at, len] = [bare.index!, url.length];
  }
  if (!url) return undefined;
  const squash = (s: string) => s.replace(/\s+/g, " ").trim();
  const before = squash(head.slice(0, at)).replace(/\s*--$/, "");
  const after = head.slice(at + len);
  // `;;a,b;;` holds the tags; what follows it is the note.
  const list = after.match(TAG_LIST);
  const tags = list ? list[1]!.split(",").map(slugTag).filter(Boolean) : [];
  const mid = squash(list ? after.slice(0, list.index) : after).replace(/^--\s*/, "");
  const tail = squash(list ? after.slice(list.index! + list[0].length) : "");
  let note: string[];
  if (title || before) {
    title = title ?? before;
    note = [mid, tail];
  } else {
    title = mid || undefined;
    note = [tail];
  }
  const more = lines
    .slice(1)
    .filter((l) => !/^(?:[-*+]|\d+[.)])\s*$/.test(l))
    .join(" ");
  const text = squash([...note, more].filter(Boolean).join(" "));
  return {
    url,
    title: title ? plain(title) : undefined,
    note: text || undefined,
    tags: [...new Set(tags)],
    pinned,
    day,
    order,
  };
}

type Mark = [string, (kids: PhrasingContent[]) => PhrasingContent];
const MARKS: Mark[] = [
  ["***", (k) => ({ type: "strong", children: [{ type: "emphasis", children: k }] })],
  ["**", (k) => ({ type: "strong", children: k })],
  ["__", (k) => ({ type: "emphasis", data: { hName: "u" }, children: k }) as PhrasingContent],
  ["~~", (k) => ({ type: "delete", children: k })],
  ["*", (k) => ({ type: "emphasis", children: k })],
  ["_", (k) => ({ type: "emphasis", children: k })],
];
const WORD = /[\p{L}\p{N}]/u;

function closing(s: string, mark: string, from: number): number {
  for (let j = from + 1; j < s.length; j++) {
    if (!s.startsWith(mark, j) || /\s/.test(s[j - 1]!) || s[j - 1] === "\\") continue;
    const next = s[j + mark.length];
    if (mark.length === 1 && (next === mark || s[j - 1] === mark)) continue;
    if (mark[0] === "_" && next && WORD.test(next)) continue;
    return j;
  }
  return -1;
}

function closePair(s: string, from: number, open: string, shut: string): number {
  let depth = 0;
  for (let j = from; j < s.length; j++) {
    if (s[j] === "\\") j++;
    else if (s[j] === open) depth++;
    else if (s[j] === shut && --depth === 0) return j;
  }
  return -1;
}

/** `[text](url "title")` at `i`: the link and where it ends, or undefined. */
function mdLink(s: string, i: number): [PhrasingContent, number] | undefined {
  const label = closePair(s, i, "[", "]");
  if (label < 0 || s[label + 1] !== "(") return undefined;
  const end = closePair(s, label + 1, "(", ")");
  if (end < 0) return undefined;
  const dest = s
    .slice(label + 2, end)
    .trim()
    .match(/^(<[^>]*>|\S+)(?:\s+(["'])(.*)\2)?$/);
  if (!dest) return undefined;
  const url = dest[1]!.replace(/^<|>$/g, "");
  const kids = noteInline(s.slice(i + 1, label));
  return [
    {
      type: "link",
      url,
      title: dest[3] ?? null,
      children: kids.length ? kids : [{ type: "text", value: url }],
    },
    end + 1,
  ];
}

/** `[[path#heading|alias]]` at `i`, as Obsidian-flavored markdown would link it. */
function wikiLink(s: string, i: number): [PhrasingContent, number] | undefined {
  const end = s.indexOf("]]", i + 2);
  if (end < 0) return undefined;
  const m = s.slice(i + 2, end).match(/^([^[\]#|]*)(#[^[\]|]*)?(?:\\?\|([^[\]]*))?$/);
  if (!m) return undefined;
  const fp = m[1]!.trim();
  const anchor = m[2]?.replace(/^#+/, "").trim() ?? "";
  if (!fp && !anchor) return undefined;
  const alias = m[3]?.trim() || (fp && anchor ? `${fp} > ${anchor}` : fp || anchor);
  const hash = anchor ? `#${anchor.startsWith("^") ? anchor : slug(anchor)}` : "";
  return [{ type: "link", url: fp + hash, children: [{ type: "text", value: alias }] }, end + 2];
}

/** A note's markdown as inline nodes. */
export function noteInline(s: string): PhrasingContent[] {
  const out: PhrasingContent[] = [];
  let buf = "";
  const flush = () => {
    if (buf) out.push({ type: "text", value: buf });
    buf = "";
  };
  let i = 0;
  scan: while (i < s.length) {
    const c = s[i]!;
    if (c === "\\" && /[\\`*_~[\]]/.test(s[i + 1] ?? "")) {
      buf += s[i + 1];
      i += 2;
      continue;
    }
    if (c === "`") {
      const end = s.indexOf("`", i + 1);
      if (end > i + 1) {
        flush();
        out.push({ type: "inlineCode", value: s.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    if (c === "[") {
      const link = s[i + 1] === "[" ? wikiLink(s, i) : mdLink(s, i);
      if (link) {
        flush();
        out.push(link[0]);
        i = link[1];
        continue;
      }
    }
    for (const [mark, make] of MARKS) {
      if (!s.startsWith(mark, i)) continue;
      const first = s[i + mark.length];
      if (!first || /\s/.test(first)) continue;
      if (mark[0] === "_" && i > 0 && WORD.test(s[i - 1]!)) continue;
      const end = closing(s, mark, i + mark.length);
      if (end < 0) continue;
      flush();
      out.push(make(noteInline(s.slice(i + mark.length, end))));
      i = end + mark.length;
      continue scan;
    }
    buf += c;
    i++;
  }
  flush();
  return out;
}

/** A note's plain text, its marks dropped. */
export const notePlain = (s: string) => toPlain(noteInline(s));
const toPlain = (nodes: PhrasingContent[]): string =>
  nodes
    .map((n) =>
      "value" in n ? n.value : "children" in n ? toPlain(n.children as PhrasingContent[]) : "",
    )
    .join("");

/**
 * Ids and the derived fields; `added` maps URLs to when git first saw them.
 * Numbers are set once the index is in order (`number`).
 */
export function finish(drafts: Draft[], added: Map<string, string> = new Map()): Link[] {
  const seen = new Set<string>();
  return drafts.map((d) => {
    let id = hashHex(d.url);
    for (let i = 1; seen.has(id); i++) id = hashHex(`${d.url}#${i}`);
    seen.add(id);
    return {
      ...d,
      id,
      no: 0,
      dn: 0,
      added: d.created ?? added.get(d.url),
      title: d.title || d.url,
      domain: domainOf(d.url),
      kind: kindOf(d.url),
      path: pathOf(d.url),
    };
  });
}

// ── Nodes ───────────────────────────────────────────────────────────────────────────────

type Props = Record<string, unknown>;
type Kid = RootContent | PhrasingContent;

const el = (tag: string, props: Props = {}, children: Kid[] = []): Paragraph => ({
  type: "paragraph",
  children: children as PhrasingContent[],
  data: { hName: tag, hProperties: props } as Paragraph["data"],
});
const t = (value: string): PhrasingContent => ({ type: "text", value });
const span = (cls: string, value: string | Kid[], props: Props = {}) =>
  el(
    "span",
    { className: cls.split(" "), ...props },
    typeof value === "string" ? [t(value)] : value,
  );
/** An inline SVG icon, as hast inside a span (no raw HTML through remark). */
const raw = (markup: string): Paragraph => ({
  type: "paragraph",
  children: [],
  data: {
    hName: "span",
    hProperties: { className: ["lk-ico"], ariaHidden: "true" },
    hChildren: fromHtml(markup, { fragment: true }).children as ElementContent[],
  } as Paragraph["data"],
});

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ymd = (day: string) => day.split("-").map(Number) as [number, number, number];
export const fmtDay = (day: string) => {
  const [y, m, d] = ymd(day);
  return `${MON[m - 1]} ${pad(d)}, ${y}`;
};
const weekday = (day: string) => {
  const [y, m, d] = ymd(day);
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]!;
};

/** A link's number in the index, padded to the width of the largest. */
export const noLabel = (no: number, total: number) => pad(no, Math.max(2, String(total).length));

const PIN =
  '<svg class="lk-pin" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M4 1h4l-.6 3.4L9.5 6.5v1h-3V11L6 11.6 5.5 11V7.5h-3v-1l2.1-2.1z"/></svg>';
const CHEVRON =
  '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg>';
const SEARCH =
  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="m10.5 10.5 3.5 3.5"/></svg>';

/** Each tag's hue: the most used first, spaced by the golden angle so neighbours differ. */
export function tagHues(links: Link[]): Map<string, number> {
  const counts = new Map<string, number>();
  links.forEach((l) => l.tags.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1)));
  const order = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return new Map(order.map(([tag], i) => [tag, Math.round((28 + i * 137.508) % 360)]));
}
let hues = new Map<string, number>();

const chip = (tag: string, extra: Kid[] = []) =>
  el(
    "button",
    {
      type: "button",
      className: ["lk-chip"],
      dataTag: tag,
      ...(hues.has(tag) ? { style: `--tag-h:${hues.get(tag)}` } : {}),
    },
    [t(`#${tag}`), ...extra],
  );
/** One specimen in the index. */
function specimen(l: Link, total: number): Paragraph {
  return el(
    "article",
    {
      className: ["lk-spec", ...(l.pinned ? ["is-pinned"] : [])],
      dataId: l.id,
      id: `l-${l.id}`,
      tabIndex: 0,
      ariaLabel: `${l.title}, number ${l.no}, ${l.dn} of its day`,
    },
    [
      el("div", { className: ["lk-spec-no"], title: `No. ${l.no} · link ${l.dn} of its day` }, [
        el("b", {}, [t(pad(l.dn))]),
        ...(l.pinned ? [raw(PIN)] : []),
      ]),
      el("div", { className: ["lk-spec-body"] }, [
        el(
          "a",
          {
            className: ["lk-spec-title"],
            href: l.url,
            target: "_blank",
            rel: "noopener noreferrer",
          },
          [t(l.title)],
        ),
        ...(l.note
          ? [el("div", { className: ["lk-spec-note"], dataNote: "" }, noteInline(l.note))]
          : []),
        ...(l.tags.length
          ? [
              el(
                "div",
                { className: ["lk-spec-tags"] },
                l.tags.map((tag) => chip(tag)),
              ),
            ]
          : []),
      ]),
      el("div", { className: ["lk-sig"] }, [span("lk-sig-no", `#${noLabel(l.no, total)}`)]),
    ],
  );
}

export type Day = { day?: string; mark?: string; remarks: RootContent[]; links: Link[] };

/** A group's count: its URLs, then the running total its newest URL brings the index to. */
const countLabel = (n: number, upTo: number) => `${pad(n)} urls / #${upTo}`;

/** The chevron that folds a group shut; the client script turns it. */
const foldButton = (label: string) =>
  el(
    "button",
    { type: "button", className: ["lk-fold"], ariaLabel: `Fold ${label}`, ariaExpanded: "true" },
    [raw(CHEVRON)],
  );

/**
 * A foldable group: its head, then its rows in a grid track that eases between 1fr and 0fr
 * as it folds. `fold` is the key the client script remembers it by.
 */
const group = (props: Props, fold: string, head: Paragraph, rows: Paragraph[]) =>
  el("div", { ...props, dataFold: fold }, [
    head,
    el("div", { className: ["lk-group-body"] }, [el("div", { className: ["lk-group-in"] }, rows)]),
  ]);

function dayHead(d: Day, upTo: number): Paragraph {
  const label = d.day ? fmtDay(d.day) : "Undated";
  return el(
    "div",
    { className: ["lk-day"], dataDay: d.day ?? "undated", id: d.day ? `d-${d.day}` : undefined },
    [
      foldButton(label),
      span("lk-dia", "", { ariaHidden: "true" }),
      span("lk-mono", label),
      ...(d.day ? [span("lk-mono lk-wk", weekday(d.day))] : []),
      ...(d.mark ? [span("lk-mark", d.mark)] : []),
      span("lk-mono lk-n", countLabel(d.links.length, upTo), { dataTotal: upTo }),
    ],
  );
}

/**
 * FIG 2.0, the constellation. It stands in for the graph view at the foot of the right
 * sidebar: the client script moves it there, so it ships hidden.
 */
function constellation(): Paragraph {
  return el("figure", { className: ["gs-links", "lk-fig"], hidden: true }, [
    el("canvas", {
      className: ["lk-cv"],
      ariaLabel:
        "Interactive 3D map of links connected by their tags. Drag to rotate, click a node to inspect it.",
    }),
    el("div", { className: ["lk-hud", "lk-hud-t"] }, [
      span("lk-hi", "FIG 2.0"),
      span("lk-hi", "Constellation"),
    ]),
    el("div", { className: ["lk-hud", "lk-hud-t2"] }, [
      span("", "Drag to rotate · scroll to zoom · esc to release"),
      span("lk-angles", "θ 0° · φ 0°"),
    ]),
    el("div", { className: ["lk-hud", "lk-hud-b"] }, [
      el("div", { className: ["lk-legend"] }, [
        el("span", {}, [el("i", { className: ["lk-lg", "lk-lg-spec"] }), t("Specimen")]),
        el("span", {}, [el("i", { className: ["lk-lg", "lk-lg-tag"] }), t("Tag")]),
        el("span", {}, [el("i", { className: ["lk-lg", "lk-lg-sel"] }), t("Inspecting")]),
      ]),
      el("div", { className: ["lk-ctrls"] }, [
        el("button", { type: "button", dataG: "orbit", ariaPressed: "true" }, [t("Orbit")]),
        el("button", { type: "button", dataG: "reset" }, [t("Reset")]),
        el("button", { type: "button", dataG: "json" }, [t("JSON")]),
      ]),
    ]),
  ]);
}

function toolbar(links: Link[]): Paragraph {
  const views: [string, string][] = [
    ["day", "Chronology"],
    ["source", "Source"],
    ["kind", "Kind"],
  ];
  const counts = new Map<string, number>();
  links.forEach((l) => l.tags.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1)));
  const tags = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return el("div", { className: ["lk-tools"] }, [
    el("div", { className: ["lk-toolbar"] }, [
      span("lk-mono lk-count", `${pad(links.length)} / ${pad(links.length)} specimens`, {
        ariaLive: "polite",
      }),
      el("label", { className: ["lk-search"] }, [
        span("lk-sr", "Search links"),
        raw(SEARCH),
        el("input", {
          type: "search",
          className: ["lk-q"],
          placeholder: "Search titles, domains, tags, notes…",
          autocomplete: "off",
          spellcheck: "false",
        }),
        el("kbd", { className: ["lk-kbd"] }, [t("/")]),
      ]),
      el(
        "div",
        { className: ["lk-seg"], role: "group", ariaLabel: "Arrange by" },
        views.map(([key, label]) =>
          el(
            "button",
            { type: "button", dataView: key, ariaPressed: key === "day" ? "true" : "false" },
            [t(label)],
          ),
        ),
      ),
    ]),
    ...(tags.length
      ? [
          el(
            "div",
            { className: ["lk-tagindex"] },
            tags.map(([tag, n]) => chip(tag, [el("em", {}, [t(String(n))])])),
          ),
        ]
      : []),
  ]);
}

/** The data the client script reads: plain text only. */
const data = (links: Link[]) =>
  links.map((l) => ({
    id: l.id,
    no: l.no,
    dn: l.dn,
    added: l.added,
    url: l.url,
    title: l.title,
    tags: l.tags,
    pin: l.pinned || undefined,
    day: l.day,
    created: l.created,
    order: l.order,
    domain: l.domain,
    kind: l.kind,
    path: l.path,
    note: l.note ? notePlain(l.note) : undefined,
    md: l.note,
  }));

/** The whole index. `days` keeps the note's own grouping and remarks. */
export function linksMount(days: Day[], links: Link[]): Paragraph {
  hues = tagHues(links);
  const json = JSON.stringify(data(links)).replace(/</g, "\\u003c");
  const tagJson = JSON.stringify(Object.fromEntries(hues)).replace(/</g, "\\u003c");
  const total = links.length;
  const pinned = links.filter((l) => l.pinned);
  return el("div", { className: ["gs-links"], dataGsLinks: "" }, [
    {
      type: "paragraph",
      children: [],
      data: {
        hName: "script",
        hProperties: { type: "application/json", dataLinksJson: "" },
        hChildren: [{ type: "text", value: json }],
      },
    } as Paragraph,
    {
      type: "paragraph",
      children: [],
      data: {
        hName: "script",
        hProperties: { type: "application/json", dataLinksTags: "" },
        hChildren: [{ type: "text", value: tagJson }],
      },
    } as Paragraph,
    constellation(),
    el("section", { className: ["lk-work"], ariaLabel: "Links" }, [
      toolbar(links),
      el("div", { className: ["lk-list"], dataView: "day" }, [
        ...(pinned.length
          ? [
              group(
                { className: ["lk-group", "is-pinned"], dataGroup: "pinned" },
                "day:pinned",
                el("div", { className: ["lk-day", "is-pinned"] }, [
                  foldButton("Pinned"),
                  raw(PIN),
                  span("lk-mono", "Pinned"),
                  span("lk-mono lk-n", countLabel(pinned.length, total), { dataTotal: total }),
                ]),
                pinned.map((l) => specimen(l, total)),
              ),
            ]
          : []),
        ...days
          .filter((d) => d.links.some((l) => !l.pinned) || d.remarks.length)
          .map((d) =>
            group(
              { className: ["lk-group"], dataGroup: d.day ?? "undated" },
              `day:${d.day ?? "undated"}`,
              dayHead(
                { ...d, links: d.links.filter((l) => !l.pinned) },
                Math.max(0, ...d.links.map((l) => l.no)),
              ),
              [
                ...(d.remarks.length ? [el("div", { className: ["lk-remark"] }, d.remarks)] : []),
                ...d.links.filter((l) => !l.pinned).map((l) => specimen(l, total)),
              ],
            ),
          ),
      ]),
      el("div", { className: ["lk-empty"], hidden: true }, [
        t("Nothing in the network answers to that."),
        span("lk-mono", "Clear the filters to widen the search"),
      ]),
    ]),
  ]);
}

const errorNode = (message: string) =>
  el("p", { className: ["gs-links-error"] }, [t(`link: ${message}`)]);

const textOf = (nodes: RootContent[] | PhrasingContent[]): string =>
  nodes
    .map((n) =>
      "value" in n && typeof n.value === "string"
        ? n.value
        : "children" in n
          ? textOf(n.children as RootContent[])
          : "",
    )
    .join("");

export type LinksOptions = {
  /** False to skip reading when each link was added from git (tests). */
  gitTimes?: boolean;
};

/**
 * Numbers every link in index order (newest day first): `no` counts down from the total at
 * the top, `dn` counts up from 1 within each day.
 */
export function number(days: Day[]) {
  let no = days.reduce((a, d) => a + d.links.length, 0);
  days.forEach((d) =>
    d.links.forEach((l, i) => {
      l.no = no--;
      l.dn = i + 1;
    }),
  );
}

/**
 * In a note set to `view: links`, files every link (list items under date headings, and
 * ```yml link fences anywhere) into the index. What comes before the first link stays above
 * it as ordinary prose; what follows a non-date heading stays after it.
 */
export const remarkLinks =
  (options: LinksOptions = {}) =>
  (tree: MdRoot, file: VFile) => {
    const fm = file.data.frontmatter as
      { view?: unknown; title?: unknown; set?: unknown; mark?: unknown } | undefined;
    if (fm?.view !== "links") return;
    const where = String(file.data.relativePath ?? file.data.slug ?? "");
    const src = String(file.value ?? "");
    const front: RootContent[] = [];
    const intro: RootContent[] = [];
    const after: RootContent[] = [];
    const errors: Paragraph[] = [];
    const days: Day[] = [];
    const drafts: Draft[] = [];
    let current: Day | undefined;
    let depth = 0;
    let started = false;
    let ended = false;
    const dayFor = (day: string | undefined) => {
      let d = days.find((x) => x.day === day);
      if (!d) days.push((d = { day, remarks: [], links: [] }));
      return d;
    };
    const order = new Map<Draft, Day>();

    for (const node of tree.children) {
      if ((node.type as string) === "yaml" || (node.type as string) === "toml") {
        front.push(node);
        continue;
      }
      if (ended) {
        after.push(node);
        continue;
      }
      if (node.type === "heading") {
        const h = node as Heading;
        const date = readDate(textOf(h.children));
        if (date) {
          started = true;
          depth = h.depth;
          current = dayFor(date.day);
          if (date.rest.replace(/[\s,.:;–—-]/g, ""))
            current.mark = date.rest.replace(/^[\s,.:;–—-]+/, "");
          continue;
        }
        if (started && h.depth <= depth) {
          ended = true;
          after.push(node);
          continue;
        }
      }
      if (node.type === "code" && isLinkFence(node as Code)) {
        started = true;
        const draft = fromFence((node as Code).value, current?.day, drafts.length);
        if (draft instanceof Error) {
          console.warn(`[graphcraft] ${where}: ${draft.message}`);
          errors.push(errorNode(draft.message));
          continue;
        }
        drafts.push(draft);
        order.set(draft, dayFor(draft.day));
        continue;
      }
      if (node.type === "list" && current) {
        const items = (node as List).children as ListItem[];
        const parsed = items.map((item) => {
          const s = item.position?.start.offset;
          const e = item.position?.end.offset;
          return s !== undefined && e !== undefined
            ? fromItem(src.slice(s, e), current!.day, 0)
            : undefined;
        });
        if (parsed.some(Boolean)) {
          for (const p of parsed) {
            if (!p) continue;
            p.order = drafts.length;
            drafts.push(p);
            order.set(p, current);
          }
          continue;
        }
      }
      if (!started) {
        if (node.type !== "thematicBreak" && node.type !== "html") intro.push(node);
        continue;
      }
      if (node.type === "thematicBreak" || node.type === "html") continue;
      if (current) current.remarks.push(node);
      else intro.push(node);
    }

    if (!drafts.length && !errors.length) {
      tree.children = [
        ...front,
        ...intro,
        errorNode("file links under a date heading, or in a ```yml link fence"),
        ...after,
      ];
      return;
    }

    const source = file.data.filePath ? path.resolve(String(file.data.filePath)) : undefined;
    const times =
      options.gitTimes === false || !source ? new Map<string, string>() : addedTimes(source);
    const links = finish(drafts, times);
    const byDraft = new Map(drafts.map((d, i) => [d, links[i]!]));
    order.forEach((day, draft) => day.links.push(byDraft.get(draft)!));
    // Newest day first; links within a day as the note files them, fences by their time.
    days.sort((a, b) => (b.day ?? "").localeCompare(a.day ?? ""));
    days.forEach((d) =>
      d.links.sort(
        (a, b) =>
          (a.created && b.created ? a.created.localeCompare(b.created) : 0) || a.order - b.order,
      ),
    );
    number(days);

    tree.children = [...front, ...errors, ...intro, linksMount(days, links), ...after];
  };

/** The links view's remark pass, styles and script, for GraphcraftTransformer to gather. */
export const LinkIndex: QuartzTransformerPlugin<LinksOptions> = (options) => ({
  name: "LinkIndex",
  markdownPlugins: () => [[remarkLinks, options ?? {}]],
  externalResources: () => ({
    css: [{ content: style, inline: true }],
    js: [{ script, loadTime: "afterDOMReady", contentType: "inline" }],
  }),
});
