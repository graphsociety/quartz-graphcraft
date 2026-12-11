// What the forum lists of an inquiry beyond its room record: who opened it, how many messages
// it holds, and the votes on it (gsn-comms.ts draws it, gsn-comms-store.ts fetches it). Apron
// has no votes of its own, so an inquiry's are the reactions with these on its first message.

import type { WireHistory, WireMessage, WireReactions } from "./gsn-comms-wire";

export const UPVOTE = "👍";
export const DOWNVOTE = "👎";

// What a set of reactions votes: both at once is neither.
export const voteIn = (emojis: string[]) =>
  Number(emojis.includes(UPVOTE)) - Number(emojis.includes(DOWNVOTE));

// The set that votes `vote` (1, -1 or 0), its other reactions as they were.
export const withVote = (emojis: string[], vote: number) => [
  ...emojis.filter((e) => e !== UPVOTE && e !== DOWNVOTE),
  ...(vote > 0 ? [UPVOTE] : vote < 0 ? [DOWNVOTE] : []),
];

export const FORUM_SORTS = ["top", "new", "active", "a–z"] as const;
export type ForumSort = (typeof FORUM_SORTS)[number];

// An inquiry's comments, each order applied among siblings: by points, newest, oldest, or
// most replies under them.
export const COMMENT_SORTS = ["top", "new", "old", "replies"] as const;
export type CommentSort = (typeof COMMENT_SORTS)[number];

const num = (v: unknown) => (typeof v === "string" || typeof v === "number" ? Number(v) || 0 : 0);

interface Tallied {
  log: number;
  from: string;
  text: string;
  raw: WireMessage; // the snapshot, for its embeds
  gone: boolean; // deleted, or moved to another room
}

// One inquiry's log, read forward page by page.
export class Tally {
  last = 0; // the newest log_id read
  latest = 0; // the room's latest when it was last read to the end
  loading = false;
  more = false; // longer than is read for a listing
  creator = "";
  private messages = new Map<string, Tallied>();
  private reactions = new Map<string, Map<string, { log: number; emojis: string[] }>>();

  constructor(private room: string) {}

  addPage(h: WireHistory) {
    for (const r of h.memberships ?? []) {
      // A room's log opens with its creator joining it.
      for (const entry of r.members ?? [])
        if (!this.creator && entry?.joined && entry.user?.user_id)
          this.creator = String(entry.user.user_id);
      this.last = Math.max(this.last, num(r.log_id));
    }
    for (const m of h.messages ?? []) this.addMessage(m);
    for (const r of h.reactions ?? []) this.addReactions(r);
    this.last = Math.max(this.last, num(h.last_log_id));
  }

  addMessage(m: WireMessage) {
    if (!m?.message_id) return;
    const id = String(m.message_id);
    const log = num(m.log_id) || num(id);
    const prev = this.messages.get(id);
    if (prev && prev.log > log) return;
    this.messages.set(id, {
      log,
      from: String(m.from?.user_id ?? ""),
      text: typeof m.body?.text === "string" ? m.body.text : "",
      raw: m,
      gone: !!m.deleted || String(m.room_id) !== this.room,
    });
  }

  addReactions(r: WireReactions) {
    const id = String(r?.message_id ?? "");
    const log = num(r?.log_id);
    for (const entry of r?.reactions ?? []) {
      const user = entry?.from?.user_id;
      if (user)
        this.setReactions(
          id,
          String(user),
          Array.isArray(entry.emojis) ? entry.emojis.map(String) : [],
          log,
        );
    }
  }

  setReactions(id: string, user: string, emojis: string[], log: number) {
    let of = this.reactions.get(id);
    if (!of) this.reactions.set(id, (of = new Map()));
    if ((of.get(user)?.log ?? 0) > log) return;
    of.set(user, { log, emojis });
  }

  reactionsBy(id: string, user: string): { log: number; emojis: string[] } {
    return this.reactions.get(id)?.get(user) ?? { log: 0, emojis: [] };
  }

  has(id: string) {
    const m = this.messages.get(id);
    return !!m && !m.gone;
  }

  // The first message, by when it was sent: one moved in later may come before it.
  get opening(): { id: string; from: string; text: string; raw: WireMessage } | undefined {
    let first: string | undefined;
    for (const [id, m] of this.messages)
      if (!m.gone && (!first || num(id) < num(first))) first = id;
    const m = first && this.messages.get(first);
    return m ? { id: first!, from: m.from, text: m.text, raw: m.raw } : undefined;
  }

  get author() {
    return this.creator || this.opening?.from || "";
  }

  // Who spoke, the author first, then by their first message.
  get people(): string[] {
    const spoke = [...this.messages]
      .filter(([, m]) => !m.gone && m.from)
      .sort(([a], [b]) => num(a) - num(b));
    return [...new Set([this.author, ...spoke.map(([, m]) => m.from)])].filter(Boolean);
  }

  // Messages in answer: all but the author's own opening one.
  get comments() {
    let n = 0;
    for (const m of this.messages.values()) if (!m.gone) n++;
    const opening = this.opening;
    return opening && opening.from === this.author ? n - 1 : n;
  }

  // Upvotes less downvotes.
  get points() {
    const opening = this.opening;
    if (!opening) return 0;
    let n = 0;
    for (const r of this.reactions.get(opening.id)?.values() ?? []) n += voteIn(r.emojis);
    return n;
  }

  // Thumbs up on the opening message, whatever else was reacted: what "top" ranks by.
  get ups() {
    const opening = this.opening;
    if (!opening) return 0;
    let n = 0;
    for (const r of this.reactions.get(opening.id)?.values() ?? [])
      if (r.emojis.includes(UPVOTE)) n++;
    return n;
  }

  // 1, -1 or 0.
  voteBy(user: string) {
    const opening = this.opening;
    return opening ? voteIn(this.reactionsBy(opening.id, user).emojis) : 0;
  }
}

// Hacker News's ranking, with an answer counting as a vote does: what draws people, sinking
// as it ages.
export function forumScore(
  points: number,
  comments: number,
  madeAt: number,
  now = Date.now(),
): number {
  const hours = Math.max(0, now - madeAt) / 3_600_000;
  const worth = points + comments + 1;
  // Voted below nothing, age would lift it.
  return worth > 0 ? worth / Math.pow(hours + 2, 1.8) : worth;
}

export function agoWords(ms: number, now = Date.now()): string {
  if (!ms) return "";
  const m = Math.max(0, Math.floor((now - ms) / 60_000));
  const say = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"} ago`;
  if (m < 1) return "just now";
  if (m < 60) return say(m, "minute");
  if (m < 1440) return say(Math.floor(m / 60), "hour");
  if (m < 43_200) return say(Math.floor(m / 1440), "day");
  if (m < 525_600) return say(Math.floor(m / 43_200), "month");
  return say(Math.floor(m / 525_600), "year");
}

// A title that is only a URL, as it reads without its scheme; null for any other title.
export function bareUrl(title: string): string | null {
  const url = /^https?:\/\/(?:www\.)?(\S+?)\/?$/.exec(title.trim());
  return url ? url[1] : null;
}

// An address as typed, made whole: a bare host gets https://. Null for anything else.
export function linkUrl(raw: string): string | null {
  const text = raw.trim();
  if (!text || /\s/.test(text)) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `https://${text}`);
    const whole =
      /^https?:$/.test(url.protocol) &&
      !url.username &&
      !url.password &&
      /\.[a-z\d-]{2,}$/i.test(url.hostname);
    return whole ? url.href : null;
  } catch {
    return null;
  }
}

// The site a link is on, as short as names it: its owner too on a forge.
export function linkSite(url: string): string {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    const owner = u.pathname.split("/")[1];
    return /^(github|gitlab|codeberg)\.(com|org)$/.test(host) && owner ? `${host}/${owner}` : host;
  } catch {
    return "";
  }
}

// ---- an inquiry's comments, as Hacker News threads them ----

export interface Comment {
  id: string;
  replyTo?: string;
  at: number;
  points: number;
}

export interface PlacedComment<T> {
  comment: T;
  depth: number;
  parent: string; // the comment it answers ("" at the top)
  root: string; // the top-level comment it hangs from ("" at the top)
  prev: string; // its siblings either side ("" at either end)
  next: string;
  folded: boolean;
  replies: number; // every comment under it, folded or not
}

// The comments in reading order: each under the one it answers (an answer to the inquiry's
// opening message, or to one not loaded, sits at the top), siblings in the chosen order (by
// default by points, then oldest first). A folded comment keeps its row; what is under it is
// left out.
export function commentTree<T extends Comment>(
  comments: T[],
  story: string,
  folded: Set<string>,
  sort: CommentSort = "top",
): PlacedComment<T>[] {
  const ids = new Set(comments.map((c) => c.id));
  const under = new Map<string, T[]>();
  for (const c of comments) {
    const parent =
      c.replyTo && c.replyTo !== story && c.replyTo !== c.id && ids.has(c.replyTo) ? c.replyTo : "";
    under.set(parent, [...(under.get(parent) ?? []), c]);
  }
  const count = (id: string, seen: Set<string>): number =>
    (under.get(id) ?? []).reduce(
      (n, c) => (seen.has(c.id) ? n : (seen.add(c.id), n + 1 + count(c.id, seen))),
      0,
    );
  const replyCount = new Map(comments.map((c) => [c.id, count(c.id, new Set([c.id]))]));
  const order: Record<CommentSort, (a: T, b: T) => number> = {
    top: (a, b) => b.points - a.points || a.at - b.at,
    new: (a, b) => b.at - a.at,
    old: (a, b) => a.at - b.at,
    replies: (a, b) =>
      (replyCount.get(b.id) ?? 0) - (replyCount.get(a.id) ?? 0) ||
      b.points - a.points ||
      a.at - b.at,
  };
  for (const list of under.values()) list.sort(order[sort]);
  const out: PlacedComment<T>[] = [];
  const seen = new Set<string>();
  const walk = (parent: string, root: string, depth: number) => {
    const list = (under.get(parent) ?? []).filter((c) => !seen.has(c.id));
    list.forEach((c, i) => {
      seen.add(c.id);
      const fold = folded.has(c.id);
      out.push({
        comment: c,
        depth,
        parent,
        root,
        prev: list[i - 1]?.id ?? "",
        next: list[i + 1]?.id ?? "",
        folded: fold,
        replies: count(c.id, new Set([c.id])),
      });
      if (fold) for (const id of descendants(c.id)) seen.add(id);
      else walk(c.id, root || c.id, depth + 1);
    });
  };
  const descendants = (id: string): string[] =>
    (under.get(id) ?? []).flatMap((c) => [c.id, ...descendants(c.id)]);
  walk("", "", 0);
  return out;
}
