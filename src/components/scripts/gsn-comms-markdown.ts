// The Discord-like markdown of Chat messages, in two renderings from one parser:
// - edit: for the composer. Markers stay visible and count toward caret offsets.
//   Custom emoji keep their shortcode on the image for draft serialization.
// - view: for sent messages. Markers go; what they mark becomes the element.
// Inline: ***bold italic***, **bold**, *italic* or _italic_, __underline__, ~~strike~~,
// `code`, [label](https://…), bare URLs, and [[note]] / [[note|label]]. A backslash before
// any ASCII punctuation keeps that character as text, as Discord does: "\:name:" is not an
// emoji, "\*a*" not italic. The editor shows the backslash as a marker; the view drops it.
// Lines: "# ", "## ", "### " headings and "> " quotes.
// Mentions: "@user_id" (Apron Appendix A.3) of a user this client knows: a pill with their
// name in the view, the ID kept as text in the editor. Who is notified is the message's
// body.mentions, never its text (gsn-comms-store.ts sends both).

export type Mode = "edit" | "view";

// How the view renders a wikilink or a bare URL (gsn-comms.ts resolves notes and cards).
export type LinkRenderer = (link: {
  wiki?: string;
  alias?: string;
  raw: string;
  url?: string;
}) => string;

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

// The ID after an "@" (Appendix A.3): the longest run of [A-Za-z0-9_.+@:-] that starts and
// ends with a letter, a digit or "_", so "@ada@example.com." names ada@example.com.
export const TEXT_ID = "[A-Za-z0-9_](?:[A-Za-z0-9_.+@:-]*[A-Za-z0-9_])?";
// "@id" not right after a letter or digit (so an email address is not a mention), nor after
// a backslash ("\@id" is escaped, so it is text and notifies no one).
export const MENTION = new RegExp(`(?<![A-Za-z0-9\\\\])@(${TEXT_ID})`, "g");

// Order matters: code first (nothing inside it is markup, a backslash included), then an
// escape, links before mentions and emphasis (an ID may hold "_"), longer markers before
// shorter ones.
const INLINE = new RegExp(
  [
    "(?<code>`)(?<codeText>[^`\\n]+)`",
    "\\\\(?<escaped>[!-/:-@\\[-`{-~])",
    "\\[\\[(?<wiki>[^\\]|#\\n]+)(?<wikiHash>#[^\\]|\\n]*)?(?:\\|(?<alias>[^\\]\\n]+))?\\]\\]",
    "\\[(?<label>[^\\]\\n]+)\\]\\((?<href>https?:\\/\\/[^\\s)]+)\\)",
    "(?<url>https?:\\/\\/[^\\s<\\u200b]+[^\\s<\\u200b.,;:!?)\\]'\"])",
    "(?<emoji>:[A-Za-z0-9_+-]+:)",
    `(?<![A-Za-z0-9])@(?<mention>${TEXT_ID})`,
    "(?<bi>\\*\\*\\*)(?=\\S)(?<biText>[^\\n]*?\\S)\\*\\*\\*",
    // A closing ** with a * right after it is italic's end then bold's: **a *b*** nests.
    "(?<b>\\*\\*)(?=\\S)(?<bText>[^\\n]*?\\S)\\*\\*(?!\\*)",
    "(?<u>__)(?=\\S)(?<uText>[^\\n]*?\\S)__",
    "(?<s>~~)(?=\\S)(?<sText>[^\\n]*?\\S)~~",
    "(?<i>\\*)(?=[^\\s*])(?<iText>[^\\n*]*?[^\\s*])\\*",
    "(?<![\\w])(?<i2>_)(?=[^\\s_])(?<i2Text>[^\\n_]*?[^\\s_])_(?![\\w])",
  ].join("|"),
  "g",
);

// Set by gsn-comms.ts from the server's catalog.
let emojiRenderer: ((key: string, mode: Mode) => string | null) | null = null;
export const setEmojiRenderer = (fn: typeof emojiRenderer) => {
  emojiRenderer = fn;
};

// How the editor draws a bare URL in place of its plain text (gsn-comms.ts: a link to a
// message as its pill, an uneditable atom standing for the URL); null keeps the text.
let editUrlRenderer: ((url: string) => string | null) | null = null;
export const setEditUrlRenderer = (fn: typeof editUrlRenderer) => {
  editUrlRenderer = fn;
};

// Who an "@id" names: a known user's display name and whether it is me, else null (the
// text stays as written). Set by gsn-comms.ts.
let mentionResolver: ((id: string) => { name: string; me: boolean } | null) | null = null;
export const setMentionResolver = (fn: typeof mentionResolver) => {
  mentionResolver = fn;
};

const mark = (s: string) => `<span class="md-m">${esc(s)}</span>`;

// Emphasis: edit keeps the markers around the styled text; view keeps only the element.
const wrap = (mode: Mode, tag: string, cls: string, marker: string, inner: string) =>
  mode === "edit"
    ? `<span class="${cls}">${mark(marker)}${inner}${mark(marker)}</span>`
    : `<${tag}>${inner}</${tag}>`;

export function inline(text: string, mode: Mode, link?: LinkRenderer): string {
  let out = "";
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    const g = m.groups!;
    out += esc(text.slice(last, m.index));
    last = m.index! + m[0].length;
    if (g.code) {
      out +=
        mode === "edit"
          ? `<span class="md-code">${mark("`")}${esc(g.codeText)}${mark("`")}</span>`
          : `<code>${esc(g.codeText)}</code>`;
    } else if (g.escaped) {
      out += mode === "edit" ? `${mark("\\")}${esc(g.escaped)}` : esc(g.escaped);
    } else if (g.wiki) {
      out +=
        mode === "edit"
          ? `<span class="md-link">${esc(m[0])}</span>`
          : link
            ? link({ wiki: g.wiki + (g.wikiHash ?? ""), alias: g.alias, raw: m[0] })
            : esc(g.alias ?? g.wiki);
    } else if (g.label) {
      out +=
        mode === "edit"
          ? `${mark("[")}<span class="md-label">${inline(g.label, mode)}</span>${mark("](")}<span class="md-url">${esc(g.href)}</span>${mark(")")}`
          : `<a href="${esc(g.href)}" target="_blank" rel="noopener noreferrer">${inline(g.label, mode)}</a>`;
    } else if (g.url) {
      out +=
        mode === "edit"
          ? (editUrlRenderer?.(g.url) ?? `<span class="md-url">${esc(g.url)}</span>`)
          : link
            ? link({ url: g.url, raw: m[0] })
            : `<a href="${esc(g.url)}" target="_blank" rel="noopener noreferrer">${esc(g.url)}</a>`;
    } else if (g.emoji) {
      out += emojiRenderer?.(g.emoji, mode) ?? esc(g.emoji);
    } else if (g.mention) {
      const who = mentionResolver?.(g.mention);
      out += !who
        ? esc(m[0])
        : mode === "edit"
          ? `<span class="md-mention${who.me ? " me" : ""}">${esc(m[0])}</span>`
          : `<span class="gsn-cm-mention${who.me ? " me" : ""}" title="@${esc(g.mention)}">@${esc(who.name)}</span>`;
    } else if (g.bi) {
      out +=
        mode === "edit"
          ? `<span class="md-b md-i">${mark("***")}${inline(g.biText, mode, link)}${mark("***")}</span>`
          : `<strong><em>${inline(g.biText, mode, link)}</em></strong>`;
    } else if (g.b) out += wrap(mode, "strong", "md-b", "**", inline(g.bText, mode, link));
    else if (g.u) out += wrap(mode, "u", "md-u", "__", inline(g.uText, mode, link));
    else if (g.s) out += wrap(mode, "s", "md-s", "~~", inline(g.sText, mode, link));
    else if (g.i) out += wrap(mode, "em", "md-i", "*", inline(g.iText, mode, link));
    else if (g.i2) out += wrap(mode, "em", "md-i", "_", inline(g.i2Text, mode, link));
  }
  return out + esc(text.slice(last));
}

const HEADING = /^(#{1,3}) (?=\S)/;
const QUOTE = /^> ?/;

// One line: a heading, a quote, or plain inline text.
export function line(text: string, mode: Mode, link?: LinkRenderer): string {
  const h = HEADING.exec(text);
  if (h) {
    const level = h[1].length;
    const body = inline(text.slice(h[0].length), mode, link);
    return mode === "edit"
      ? `<span class="md-h md-h${level}">${mark(h[0])}${body}</span>`
      : `<span class="md-h md-h${level}">${body}</span>`;
  }
  const q = QUOTE.exec(text);
  if (q && text.startsWith(">")) {
    const body = inline(text.slice(q[0].length), mode, link);
    return mode === "edit"
      ? `<span class="md-q">${mark(q[0])}${body}</span>`
      : `<span class="md-q">${body}</span>`;
  }
  return inline(text, mode, link);
}

// The composer's contents: every line, newlines kept as text.
export function editHtml(text: string): string {
  return text
    .split("\n")
    .map((l) => line(l, "edit"))
    .join("\n");
}

// Lines of a sent message's paragraph, each a block.
export function viewLines(text: string, link?: LinkRenderer): string {
  return text
    .split("\n")
    .map((l) => `<span class="md-line">${line(l, "view", link) || "<br />"}</span>`)
    .join("");
}

const BULLET = /^\s*[-*+]\s+(.*)$/;
const NUMBERED = /^\s*(\d{1,9})[.)]\s+(.*)$/;

/** A line's leading indent, a tab counted as four spaces. */
const indentOf = (l: string) => {
  let n = 0;
  for (const c of l) {
    if (c === " ") n += 1;
    else if (c === "\t") n += 4;
    else break;
  }
  return n;
};

type ListItem = { indent: number; tag: "ul" | "ol"; start: number; text: string };

/**
 * List items as nested lists: an item indented past the one before it opens a list inside
 * that item; one at a shallower indent closes lists back to the nearest at or above its own.
 */
function listHtml(items: ListItem[], render: (text: string) => string): string {
  let out = "";
  const open: { indent: number; tag: "ul" | "ol" }[] = [];
  const openList = (item: ListItem) => {
    const start = item.tag === "ol" && item.start !== 1 ? ` start="${item.start}"` : "";
    out += `<${item.tag}${start}>`;
    open.push({ indent: item.indent, tag: item.tag });
  };
  for (const item of items) {
    while (open.length > 1 && open[open.length - 1]!.indent > item.indent)
      out += `</li></${open.pop()!.tag}>`;
    const top = open[open.length - 1];
    if (!top) openList(item);
    else if (item.indent > top.indent) openList(item);
    else if (item.tag !== top.tag) {
      out += `</li></${open.pop()!.tag}>`;
      openList({ ...item, indent: top.indent });
    } else out += "</li>";
    out += `<li>${render(item.text)}`;
  }
  while (open.length) out += `</li></${open.pop()!.tag}>`;
  return out;
}
const FENCE = /^[ \t]*(`{3,}(?!`)|~{3,}(?!~))[ \t]*([^\r\n]*)$/;

const copyIcon = (checked: boolean) => `
  <svg class="${checked ? "md-copy-check" : "md-copy-icon"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" />
    <path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" />
    ${checked ? '<path d="M11 14l2 2l4 -4" />' : ""}
  </svg>`;

// Folds the block down to its caption (gsn-comms.ts, toggleCode).
const toggleCodeControl = `<button type="button" class="md-code-toggle" data-cm="toggle-code" aria-expanded="true" aria-label="Collapse code"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6l6 -6" /></svg></button>`;

const downloadIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" /><path d="M7 11l5 5l5 -5" /><path d="M12 4l0 12" /></svg>`;

// Download sits before copy (gsn-comms.ts, downloadCode).
const copyCodeControl = `<span class="md-code-actions"><button type="button" data-cm="download-code" aria-label="Download code">${downloadIcon}</button><button type="button" data-cm="copy-code" aria-label="Copy code">${copyIcon(false)}${copyIcon(true)}</button><span class="md-copy-status" role="status"></span></span>`;

const openFence = (line: string) => {
  const match = FENCE.exec(line.trimEnd());
  if (!match || (match[1][0] === "`" && match[2].includes("`"))) return null;
  const language = match[2].split(/\s/, 1)[0].toLowerCase();
  return { marker: match[1], language };
};

const closesFence = (line: string, marker: string) => {
  const trimmed = line.trim();
  return trimmed.length >= marker.length && trimmed === marker[0].repeat(trimmed.length);
};

// Blank lines separate prose paragraphs, including the note cards that follow
// them, but belong to the source when they occur inside a code fence.
export function messageParagraphs(text: string): string[] {
  const paragraphs: string[] = [];
  let lines: string[] = [];
  let marker = "";
  for (const line of text.split("\n")) {
    if (marker) {
      if (closesFence(line, marker)) marker = "";
    } else if (!line.trim()) {
      if (lines.length) paragraphs.push(lines.join("\n"));
      lines = [];
      continue;
    } else {
      marker = openFence(line)?.marker ?? "";
    }
    lines.push(line);
  }
  if (lines.length) paragraphs.push(lines.join("\n"));
  return paragraphs;
}

// Links for previews, using the same tokens as rendering; code never fetches.
export function messageLinks(text: string): string[] {
  const links: string[] = [];
  let marker = "";
  for (const line of text.split("\n")) {
    if (marker) {
      if (closesFence(line, marker)) marker = "";
      continue;
    }
    marker = openFence(line)?.marker ?? "";
    if (marker) continue;
    for (const m of line.matchAll(INLINE)) {
      const g = m.groups!;
      if (g.url || g.href) links.push(g.url || g.href);
      else if (g.biText || g.bText || g.uText || g.sText || g.iText || g.i2Text) {
        links.push(
          ...messageLinks(g.biText || g.bText || g.uText || g.sText || g.iText || g.i2Text),
        );
      }
    }
  }
  return links;
}

// A sent message's paragraph as blocks: runs of lines in <p>, "- " and "1. " lists, and
// ``` fenced code (a server's command replies are CommonMark, §3.5.2).
export function viewBlocks(text: string, link?: LinkRenderer): string {
  let out = "";
  let lines: string[] = [];
  let list: ListItem[] = [];
  const flushLines = () => {
    if (lines.length)
      out += `<p>${lines.map((l) => `<span class="md-line">${line(l, "view", link) || "<br />"}</span>`).join("")}</p>`;
    lines = [];
  };
  const flushList = () => {
    if (list.length) out += listHtml(list, (text) => line(text, "view", link));
    list = [];
  };
  const all = text.split("\n");
  for (let n = 0; n < all.length; n++) {
    const l = all[n];
    const fence = openFence(l);
    if (fence) {
      flushLines();
      flushList();
      const code: string[] = [];
      while (++n < all.length && !closesFence(all[n], fence.marker)) code.push(all[n]);
      const language = fence.language ? ` data-code-language="${esc(fence.language)}"` : "";
      out += `<figure class="md-code-block"><figcaption><span class="md-code-label">${toggleCodeControl}<span>${esc(fence.language || "Code")}</span></span>${copyCodeControl}</figcaption><div class="md-code-fold"><div><pre class="md-pre"><code${language}>${esc(code.join("\n"))}</code></pre></div></div></figure>`;
      continue;
    }
    const b = BULLET.exec(l);
    const o = b ? null : NUMBERED.exec(l);
    if (b || o) {
      flushLines();
      list.push({
        indent: indentOf(l),
        tag: b ? "ul" : "ol",
        start: o ? Number(o[1]) : 1,
        text: b ? b[1]! : o![2]!,
      });
      continue;
    }
    // A line just after a list item, not blank, continues that item (a soft wrap).
    if (list.length && l.trim() && /^\s/.test(l)) {
      list[list.length - 1]!.text += " " + l.trim();
      continue;
    }
    flushList();
    lines.push(l);
  }
  flushLines();
  flushList();
  return out;
}

// A block of markdown (a description, a server's welcome): lines, and "- " bullet lists.
export function blockHtml(text: string, link?: LinkRenderer): string {
  let out = "";
  let list = false;
  for (const l of text.replace(/\s+$/, "").split("\n")) {
    const bullet = /^\s*[-*+]\s+(.*)$/.exec(l);
    if (bullet) {
      if (!list) out += "<ul>";
      list = true;
      out += `<li>${line(bullet[1], "view", link)}</li>`;
      continue;
    }
    if (list) out += "</ul>";
    list = false;
    out += `<span class="md-line">${line(l, "view", link) || "<br />"}</span>`;
  }
  return out + (list ? "</ul>" : "");
}

// File extensions for a fence's language, by its common names; anything else saves as .txt.
const CODE_EXTENSIONS: Record<string, string> = {
  bash: "sh",
  sh: "sh",
  shell: "sh",
  zsh: "zsh",
  fish: "fish",
  console: "sh",
  powershell: "ps1",
  ps1: "ps1",
  bat: "bat",
  cmd: "bat",
  js: "js",
  javascript: "js",
  mjs: "mjs",
  cjs: "cjs",
  jsx: "jsx",
  ts: "ts",
  typescript: "ts",
  tsx: "tsx",
  py: "py",
  python: "py",
  rb: "rb",
  ruby: "rb",
  php: "php",
  pl: "pl",
  perl: "pl",
  lua: "lua",
  go: "go",
  golang: "go",
  rs: "rs",
  rust: "rs",
  c: "c",
  h: "h",
  cpp: "cpp",
  "c++": "cpp",
  cc: "cc",
  hpp: "hpp",
  cs: "cs",
  csharp: "cs",
  java: "java",
  kt: "kt",
  kotlin: "kt",
  swift: "swift",
  scala: "scala",
  dart: "dart",
  zig: "zig",
  nim: "nim",
  hs: "hs",
  haskell: "hs",
  ml: "ml",
  ocaml: "ml",
  ex: "ex",
  elixir: "ex",
  erl: "erl",
  erlang: "erl",
  clj: "clj",
  clojure: "clj",
  lisp: "lisp",
  scheme: "scm",
  r: "r",
  julia: "jl",
  jl: "jl",
  m: "m",
  matlab: "m",
  html: "html",
  xml: "xml",
  svg: "svg",
  css: "css",
  scss: "scss",
  sass: "sass",
  less: "less",
  vue: "vue",
  svelte: "svelte",
  astro: "astro",
  json: "json",
  jsonc: "jsonc",
  json5: "json5",
  yaml: "yaml",
  yml: "yml",
  toml: "toml",
  ini: "ini",
  csv: "csv",
  tsv: "tsv",
  sql: "sql",
  graphql: "graphql",
  gql: "graphql",
  proto: "proto",
  md: "md",
  markdown: "md",
  mdx: "mdx",
  tex: "tex",
  latex: "tex",
  rst: "rst",
  dockerfile: "Dockerfile",
  docker: "Dockerfile",
  makefile: "Makefile",
  make: "Makefile",
  nix: "nix",
  tf: "tf",
  terraform: "tf",
  hcl: "hcl",
  diff: "diff",
  patch: "patch",
  vim: "vim",
  asm: "asm",
  wasm: "wat",
  wat: "wat",
  sol: "sol",
  solidity: "sol",
  txt: "txt",
  text: "txt",
};

/** The file a code block downloads as: snippet.<ext>, or the bare name for Dockerfile and Makefile. */
export function codeFileName(language: string | undefined) {
  const lang = (language ?? "").trim().toLowerCase().split(/[\s{]/)[0] ?? "";
  const ext = CODE_EXTENSIONS[lang] ?? "txt";
  return ext === "Dockerfile" || ext === "Makefile" ? ext : `snippet.${ext}`;
}
