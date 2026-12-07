// The logic behind selecting messages in Chat (gsn-comms.ts draws it): ranges over the feed's
// order, and the transcript "Copy to clipboard" writes.

import type { Message } from "./gsn-comms-store";

// The messages from `a` to `b` in the feed's order, both included, whichever comes first.
export function rangeBetween(order: string[], a: string, b: string): string[] {
  const i = order.indexOf(a);
  const j = order.indexOf(b);
  if (i < 0 || j < 0) return [b];
  return order.slice(Math.min(i, j), Math.max(i, j) + 1);
}

// Everything between the outermost picked messages, and those.
export function spanOf(order: string[], picked: ReadonlySet<string>): string[] {
  const at = order.flatMap((id, i) => (picked.has(id) ? [i] : []));
  return at.length ? order.slice(at[0], at[at.length - 1] + 1) : [];
}

// The longest title the client offers or accepts, for rooms, threads and inquiries. The
// protocol sets none (§4.2); a server may still refuse a longer one (invalid_params/too_large).
export const TITLE_MAX = 228;

// A thread's title from the message it starts with: its first line, note links by name and
// markdown markers dropped. A longer line is cut at a word and ends in "…".
export function threadTitle(text: string): string {
  const first =
    text
      .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => b ?? a)
      .split("\n")
      .map((l) => l.replace(/^\s*(?:#{1,6}\s+|>\s*|[-*+]\s+|\d{1,9}[.)]\s+)/, "").trim())
      .find(Boolean) ?? "";
  const line = first.replace(/\s+/g, " ");
  if (line.length <= TITLE_MAX) return line || "Thread";
  const cut = line.slice(0, TITLE_MAX - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > TITLE_MAX / 2 ? cut.slice(0, space) : cut).replace(/[\s.,;:!?…-]+$/, "")}…`;
}

const two = (n: number) => String(n).padStart(2, "0");
const stamp = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
};

export interface TranscriptOptions {
  order: string[]; // the feed's message ids, to say where the transcript skips some
  nameOf: (m: Message) => string;
  find: (id: string) => Message | undefined; // the message a reply answers
  gap: number; // ms: one person's messages closer than this share a header
}

// Messages as plain text to paste elsewhere: a header per run of one person's messages, with
// the local date and time, then each message as it was written (markdown and all), what it
// answers, and its files.
export function transcript(messages: Message[], options: TranscriptOptions): string {
  const { order, nameOf, find, gap } = options;
  const position = new Map(order.map((id, i) => [id, i]));
  const out: string[] = [];
  let prev: Message | undefined;
  for (const m of messages) {
    const skipped = prev ? (position.get(m.id) ?? 0) - (position.get(prev.id) ?? Infinity) - 1 : 0;
    if (skipped > 0) out.push(`[${skipped} message${skipped === 1 ? "" : "s"} omitted]`);
    const lines: string[] = [];
    const target = m.replyTo ? find(m.replyTo) : undefined;
    const grouped =
      !!prev && skipped <= 0 && prev.from.id === m.from.id && !m.replyTo && m.at - prev.at < gap;
    if (!grouped) {
      const name = nameOf(m);
      const id = m.from.id && m.from.id !== name ? ` (@${m.from.id})` : "";
      lines.push(`${name}${id} [${stamp(m.at)}]`);
    }
    if (target) {
      const flat = target.text.replace(/\s+/g, " ").trim() || "(attachment)";
      lines.push(`> ${nameOf(target)}: ${flat.length > 120 ? `${flat.slice(0, 120)}…` : flat}`);
    }
    if (m.text) lines.push(m.text);
    for (const e of m.embeds) {
      // A link's card repeats a URL that is in the text, and its image is part of the card.
      if (e.kind === "link" || e.previewImage) continue;
      const url = e.kind === "terminal" ? undefined : (e.url ?? e.image?.url);
      lines.push(
        `[${e.kind === "terminal" ? "terminal" : "file"}: ${e.title || "untitled"}]${url ? ` ${url}` : ""}`,
      );
    }
    const block = lines.join("\n");
    if (grouped && out.length) out[out.length - 1] += `\n${block}`;
    else out.push(block);
    prev = m;
  }
  return out.join("\n\n");
}
