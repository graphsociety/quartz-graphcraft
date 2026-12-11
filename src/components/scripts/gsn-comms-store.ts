import type {
  WireActivity,
  WireBody,
  WireEmbed,
  WireHistory,
  WireLinkPreview,
  WireMembership,
  WireMessage,
  WirePublicKey,
  WireReactions,
  WireResult,
  WireRoom,
  WireRoomUpdate,
  WireServer,
  WireUser,
} from "./gsn-comms-wire";
import { Tally, voteIn, withVote } from "./gsn-comms-forum";
import { MENTION } from "./gsn-comms-markdown";

// State behind the Chat workspace (gsn-comms.ts): rooms, threads (child rooms),
// messages, reactions, people and presence, all from an Apron server (apron-server-go,
// protocol v10) over WebSocket. The connection signs in as a guest, lists rooms, loads history
// per timeline on demand, and merges the server's notifications (message, reactions,
// room_update, user). It reconnects with backoff.
// The store outlives page navigations (the shell script is loaded once), so a connection stays
// up while the reader moves around the site.

export type Status = "connecting" | "connected" | "offline";

export interface User {
  id: string;
  name: string;
  // Others: the shown status ("online", "idle", "dnd", "offline", or ""). Me: the chosen one
  // ("online", "dnd", "invisible", or "").
  status: string;
  avatar?: string; // an https: or data:image URL
  bio?: string; // ext.bio
  roles?: string[]; // what the server grants (--role), sorted; accounts only
}

// What a profile change may set (Apron's `me`).
export interface ProfileChange {
  name?: string;
  avatar?: string; // "" removes it
  status?: string;
  bio?: string;
}

export interface Room {
  id: string;
  title: string;
  description: string;
  parent?: string;
  private: boolean;
  joined: boolean;
  latest: number; // ms; Apron log_ids are commit times in milliseconds
  unread: number;
  members: Set<string>; // user ids
  root?: string; // for a thread: the message it was started from (ext.gsn_root)
}

export interface Message {
  id: string;
  room: string;
  from: { id: string; name: string };
  at: number; // ms
  text: string;
  replyTo?: string;
  reactions: Map<string, string[]>; // user id -> emoji set
  embeds: Embed[];
  log: number; // log_id of the snapshot shown; an older one (from an earlier page) never replaces it
  reactionLog: Map<string, number>; // user id -> log_id of their reaction set shown
  // A `~private` notice (a command's reply or error): shown only to me, this session, and
  // never logged, so it has no message_id of its own.
  notice?: boolean;
  edited?: boolean; // its text changed after it was sent
  body?: WireBody; // the body as the server sent it, which an edit sends back (embeds by embed_id)
}

// Where a message sits in its timeline: logged ones by their id (a commit time in ms),
// notices by when they arrived.
const order = (m: Message) => (m.notice ? m.at : num(m.id));

// People joining or leaving a room, from one membership record (history or live).
export interface MemberEvent {
  log: number; // ms
  room: string;
  joined: { id: string; name: string }[];
  left: { id: string; name: string }[];
}

// Messages per page of history; older pages load as the reader scrolls up.
const PAGE = 50;

/** Whether a call failed because the server keeps guests out (see receive). */
const refusesGuest = (e: unknown) => !!(e as { guest?: boolean } | null)?.guest;
// Reading inquiries for the forum: requests at once, records per page, pages per reading.
const TALLY_REQUESTS = 4;
const TALLY_PAGE = 250;
const TALLY_PAGES = 4;
// Typing (`activity`): how long one announcement lasts, how often it repeats while the
// draft keeps changing, and the longest another client's announcement is believed.
const TYPING_SECONDS = 6;
const TYPING_EVERY = 4_000;
const TYPING_MAX = 30;

// An uploaded file (Apron `upload` embed). Until its write finishes it has no url.
export interface Embed {
  id: string;
  kind: string;
  title: string;
  url?: string;
  image?: { url: string; width?: number; height?: number; alt?: string };
  color?: string;
  imageFile?: Blob; // sender's fetched thumbnail, uploaded with the message
  imagePreview?: string; // local object URL while composing
  imageEmbedId?: string;
  imageEmbedIndex?: number; // reference before the server assigns embed IDs
  previewImage?: boolean; // hosted upload rendered inside its link card
  // A link's preview (OpenGraph, §4.8.1), loaded by a client or supplied by the server.
  og?: { title?: string; description?: string; site?: string };
  // A finished terminal's kept output (§4.8.6); while it has none, `url` is live.
  output?: string;
}

// Link cards travel in body.embeds. The existing server may drop og, so retain
// the same metadata in its standard client extension storage as well.
export const linkEmbedBody = (e: Embed) => ({
  kind: "link",
  title: e.title,
  url: e.url,
  ...(e.og
    ? {
        og: {
          title: e.og.title,
          description: e.og.description,
          site_name: e.og.site,
          ...(e.image ? { image: e.image } : {}),
        },
      }
    : {}),
});

export const linkPreviewExt = (links: Embed[]) =>
  Object.fromEntries(
    links
      .filter((e) => e.url && e.og)
      .map((e) => [
        e.url!,
        {
          ...linkEmbedBody(e).og,
          ...(e.color ? { color: e.color } : {}),
          ...(e.imageEmbedId ? { image_embed_id: e.imageEmbedId } : {}),
          ...(e.imageEmbedIndex !== undefined ? { image_embed_index: e.imageEmbedIndex } : {}),
        },
      ]),
  );

export function embedsOf(body: WireBody | undefined, previews?: Record<string, unknown>): Embed[] {
  if (!Array.isArray(body?.embeds)) return [];
  const raw = body.embeds;
  const embeds = raw
    .filter((e) => e && typeof e === "object")
    .map((source, i): Embed => {
      const saved =
        source.kind === "link" &&
        typeof source.url === "string" &&
        previews &&
        Object.hasOwn(previews, source.url)
          ? previews[source.url]
          : undefined;
      const e: WireEmbed =
        saved && typeof saved === "object"
          ? {
              ...source,
              og: { ...saved, ...(source.og && typeof source.og === "object" ? source.og : {}) },
            }
          : source;
      const metadata = saved as WireLinkPreview | undefined;
      const hosted =
        source.kind === "link" && metadata
          ? typeof metadata.image_embed_id === "string"
            ? raw.find((candidate) => candidate?.embed_id === metadata.image_embed_id)
            : Number.isInteger(metadata.image_embed_index)
              ? raw[metadata.image_embed_index as number]
              : undefined
          : undefined;
      const upload = hosted?.kind === "upload" ? hosted : undefined;
      const img = upload?.og?.image ?? e.og?.image;
      const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
      const og =
        e.og && typeof e.og === "object"
          ? {
              title: str(e.og.title),
              description: str(e.og.description),
              site: str(e.og.site_name),
            }
          : undefined;
      return {
        color:
          typeof metadata?.color === "string" && /^#[\da-f]{6}$/i.test(metadata.color)
            ? metadata.color
            : undefined,
        imageEmbedId: typeof upload?.embed_id === "string" ? upload.embed_id : undefined,
        og: og && (og.title || og.description) ? og : undefined,
        output: typeof e.output === "string" ? e.output : undefined,
        id: String(e.embed_id ?? i),
        kind: String(e.kind ?? ""),
        title: typeof e.title === "string" ? e.title : (e.og?.title ?? "file"),
        url: typeof e.url === "string" ? e.url : undefined,
        image:
          img && typeof img.url === "string"
            ? {
                url: img.url,
                width: num(img.width) || undefined,
                height: num(img.height) || undefined,
                alt: img.alt,
              }
            : undefined,
      };
    });
  const images = new Set(embeds.filter((e) => e.kind === "link").map((e) => e.imageEmbedId));
  for (const e of embeds) if (e.kind === "upload" && images.has(e.id)) e.previewImage = true;
  return embeds;
}

// A custom emoji from the server's catalog (EXTENSIONS.md, ext:emoji), keyed ":name:".
export interface CustomEmoji {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
  staticUrl?: string;
  category?: string;
  tags: string[];
  hidden: boolean;
}

// A catalog URL clients may load: https, http on a loopback host, or a JSON data: URL.
function catalogAllowed(url: string) {
  if (/^data:application\/json[,;]/i.test(url)) return true;
  try {
    const u = new URL(url);
    if (u.protocol === "https:") return true;
    const h = u.hostname.replace(/^\[|\]$/g, "");
    return (
      u.protocol === "http:" &&
      (h === "localhost" || h.endsWith(".localhost") || h === "::1" || /^127\./.test(h))
    );
  } catch {
    return false;
  }
}

export interface ApronConfig {
  url: string;
  name: string;
  // A bearer token from a passkey or token sign-in (§3.2.1): later connections sign back
  // in with it instead of as a new guest.
  token?: string;
}

// What the server says about itself in its `server` frame, for the sign-in dialog.
export interface ServerInfo {
  title: string;
  description: string;
  welcome: string;
  avatar: string;
  auth: string[];
  signup: string[];
  apron: number; // the protocol version it speaks
}

// A server this device has connected to, for the server switcher (gsn-comms-server.ts).
// Each keeps its own sign-in token, so switching back signs in again as the same account.
export interface RecentServer {
  url: string;
  title: string;
  avatar: string;
  starred: boolean;
  at: number; // last connected (ms)
  token?: string;
}

export type SignInScheme = "guest" | "token" | "webauthn";

const CONFIG_KEY = "gsn-apron";
export const RECENT_KEY = "gsn-apron-recent";
const RECENT_MAX = 12; // unstarred servers kept
// Graph Society's Apron server, unless the site (APRON_URL) or the reader names another.
const DEFAULT_URL = "wss://graphsociety.org/ws";

type Frame = {
  id?: string;
  method?: string;
  params?: object;
  result?: WireResult;
  error?: { code: number | string; message: string };
};

// Avatar and bio from a user object. Current user objects are complete, so a missing ext
// clears the bio; `removed` names fields a change cleared.
function profileFields(u: WireUser, prev?: User): Pick<User, "avatar" | "bio" | "roles"> {
  const removed: unknown[] = Array.isArray(u.removed) ? u.removed : [];
  const avatar =
    typeof u.avatar === "string" && u.avatar
      ? u.avatar
      : removed.includes("avatar")
        ? undefined
        : prev?.avatar;
  const bio =
    u.ext && typeof u.ext === "object"
      ? typeof u.ext.bio === "string"
        ? u.ext.bio
        : undefined
      : removed.includes("ext")
        ? undefined
        : prev?.bio;
  // Roles come with whole user objects; a status-only notification leaves them as they were.
  const roles = Array.isArray(u.roles)
    ? u.roles.filter((r: unknown): r is string => typeof r === "string" && r !== "")
    : prev?.roles;
  return { avatar, bio, roles: roles?.length ? roles : undefined };
}

const num = (v: unknown) => (typeof v === "string" || typeof v === "number" ? Number(v) || 0 : 0);

export function savedConfig(): ApronConfig {
  try {
    const raw = JSON.parse(localStorage.getItem(CONFIG_KEY) ?? "null");
    if (raw && typeof raw.url === "string" && raw.url) {
      return {
        url: raw.url,
        name: typeof raw.name === "string" ? raw.name : "",
        ...(typeof raw.token === "string" && raw.token ? { token: raw.token } : {}),
      };
    }
  } catch {
    // Storage is unavailable or its value unreadable: keep the default.
  }
  // The site may name a default server at build time (APRON_URL, frames/GraphSocietyFrame.tsx).
  const url = document.getElementById("gsn-app")?.dataset.gsnApron;
  return { url: url || DEFAULT_URL, name: "" };
}

export function recentServers(): RecentServer[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return (raw as RecentServer[])
      .filter((r) => r && typeof r.url === "string" && r.url)
      .map((r) => ({
        url: r.url,
        title: typeof r.title === "string" ? r.title : "",
        avatar: typeof r.avatar === "string" ? r.avatar : "",
        starred: r.starred === true,
        at: num(r.at),
        ...(typeof r.token === "string" && r.token ? { token: r.token } : {}),
      }))
      .sort((a, b) => Number(b.starred) - Number(a.starred) || b.at - a.at);
  } catch {
    return [];
  }
}

function saveRecent(list: RecentServer[]) {
  let unstarred = 0;
  const kept = list.filter((r) => r.starred || ++unstarred <= RECENT_MAX);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(kept));
  } catch {
    // Storage is unavailable: the choice lasts only for this visit.
  }
}

// Adds or updates a recent server; `change` merges into what is kept for it.
export function updateRecent(url: string, change: Partial<Omit<RecentServer, "url">>) {
  const list = recentServers();
  const prev = list.find((r) => r.url === url);
  const next: RecentServer = {
    url,
    title: "",
    avatar: "",
    starred: false,
    at: 0,
    ...prev,
    ...change,
  };
  if (!next.token) delete next.token;
  saveRecent(
    [next, ...list.filter((r) => r.url !== url)].sort(
      (a, b) => Number(b.starred) - Number(a.starred) || b.at - a.at,
    ),
  );
}

export function forgetRecent(url: string) {
  saveRecent(recentServers().filter((r) => r.url !== url));
}

function saveConfig(config: ApronConfig | null) {
  try {
    if (config) localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    else localStorage.removeItem(CONFIG_KEY);
  } catch {
    // Storage is unavailable: the choice lasts only for this visit.
  }
}

// ---------- WebAuthn (§4.10): options arrive as WebAuthn JSON, binary as base64url ----------

const fromB64 = (s: string) => {
  const b = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  return Uint8Array.from(b, (c) => c.charCodeAt(0)).buffer;
};
const toB64 = (buf: ArrayBuffer | null | undefined) => {
  if (!buf) return undefined;
  let s = "";
  for (const byte of new Uint8Array(buf)) s += String.fromCharCode(byte);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
// Not every browser with passkeys reads WebAuthn JSON itself.
const PKC = () => window.PublicKeyCredential as Partial<typeof PublicKeyCredential> | undefined;

function creationOptions(o: WirePublicKey): PublicKeyCredentialCreationOptions {
  const native = PKC()?.parseCreationOptionsFromJSON?.(o);
  if (native) return native;
  return {
    ...o,
    challenge: fromB64(o.challenge),
    user: { ...o.user, id: fromB64(o.user.id) },
    excludeCredentials: (o.excludeCredentials ?? []).map((c) => ({ ...c, id: fromB64(c.id) })),
  } as PublicKeyCredentialCreationOptions;
}

function requestOptions(o: WirePublicKey): PublicKeyCredentialRequestOptions {
  const native = PKC()?.parseRequestOptionsFromJSON?.(o);
  if (native) return native;
  return {
    ...o,
    challenge: fromB64(o.challenge),
    allowCredentials: (o.allowCredentials ?? []).map((c) => ({ ...c, id: fromB64(c.id) })),
  } as PublicKeyCredentialRequestOptions;
}

function credentialJSON(c: PublicKeyCredential): Record<string, unknown> {
  const native = c as Partial<Pick<PublicKeyCredential, "toJSON">>;
  if (native.toJSON) return native.toJSON() as unknown as Record<string, unknown>;
  const r = c.response as AuthenticatorAttestationResponse | AuthenticatorAssertionResponse;
  const response: Record<string, unknown> = { clientDataJSON: toB64(r.clientDataJSON) };
  if ("attestationObject" in r) {
    response.attestationObject = toB64(r.attestationObject);
    response.transports = r.getTransports?.() ?? [];
  } else {
    response.authenticatorData = toB64(r.authenticatorData);
    response.signature = toB64(r.signature);
    response.userHandle = toB64(r.userHandle);
  }
  return {
    id: c.id,
    rawId: toB64(c.rawId),
    type: c.type,
    response,
    authenticatorAttachment: c.authenticatorAttachment ?? undefined,
    clientExtensionResults: c.getClientExtensionResults(),
  };
}

// The RP ID must be the server's host or a domain it is under (§4.10).
function rpIdOf(o: WirePublicKey, serverUrl: string, action: string) {
  const host = new URL(serverUrl).hostname;
  const rp = (action === "register" ? o.rp?.id : o.rpId) || window.location.hostname;
  if (host !== rp && !host.endsWith(`.${rp}`))
    throw new Error(`The server asked for passkeys of ${rp}, which is not ${host}.`);
  return rp;
}

class CommsStore {
  status: Status = "connecting";
  error = "";
  server = "";
  me: User | null = null;
  // Whether I may post, react, join and start threads. A server with the ext:permissions
  // extension says so in my ext.permissions.write (guests may be read-only until they
  // sign in); without it, everyone may.
  canWrite = true;
  // Whether the server offers passkey sign-in (auth scheme "webauthn").
  passkeys = false;
  info: ServerInfo | null = null;
  signedInWith: SignInScheme | "" = "";
  private permissionsExt = false;
  // Whether the server takes slash commands (cap `command`, PROTOCOL.md §4.1).
  commands = false;
  // Whether the server relays typing and read cursors (cap `activity`).
  private activity = false;
  // Who is typing, per room: user id → name and when the announcement lapses (ms).
  private typers = new Map<string, Map<string, { name: string; until: number }>>();
  private typingListeners = new Set<() => void>();
  private typingTimer = 0;
  // My own announcement: the room it was for and when it went out.
  private typingSent = { room: "", at: 0 };
  // The server's custom emoji (ext:emoji), once its catalog has loaded.
  emoji = new Map<string, CustomEmoji>();
  emojiExt = false; // the server takes /emoji add from this connection (ext:emoji)
  emojiCatalogStatus: "unavailable" | "loading" | "ready" | "error" = "unavailable";
  private emojiCatalog: { url: string } | null = null;
  private notices = 0;
  private authed = false; // this connection has signed in
  rooms = new Map<string, Room>();
  users = new Map<string, User>();
  messages = new Map<string, Message[]>(); // per room; absent until loaded
  loading = new Set<string>();
  loadingOlder = new Set<string>();
  // Where the next older page ends, per loaded timeline, and whether there is one.
  private pages = new Map<string, { before: number; more: boolean }>();
  // Deleted messages, so an older page does not bring them back.
  private deleted = new Map<string, number>();
  // What the forum lists of each inquiry.
  readonly tallies = new Map<string, Tally>();
  private tallyQueue: string[] = [];
  private tallying = 0;
  // Where each message's latest snapshot put it: a move leaves the earlier ones in the room it
  // came from, whose history still holds them.
  private placed = new Map<string, { room: string; log: number }>();
  // Joins and leaves per room, oldest first.
  memberEvents = new Map<string, MemberEvent[]>();
  private memberSeen = new Set<string>();
  private threadsLoaded = new Set<string>();
  // Rooms a guest was refused (the server's "guests can only read here"), by id: neither
  // joined nor read. Asked for once per connection, never again, so a refusal is not a loop.
  readonly sealed = new Set<string>();
  readonly loadingThreads = new Set<string>();

  private listeners = new Set<() => void>();
  private arrivals = new Set<(m: Message) => void>();
  private ws: WebSocket | null = null;
  private pending = new Map<
    string,
    { resolve: (r: WireResult) => void; reject: (e: Error) => void }
  >();
  private seq = 0;
  private ping = 0;
  private retry = 0;
  private retryTimer = 0;
  private config: ApronConfig | null = null;
  private active = "";
  private queued = false;

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }

  // Typing changes on its own channel: it comes often, and needs no full redraw.
  onTyping(fn: () => void) {
    this.typingListeners.add(fn);
    return () => void this.typingListeners.delete(fn);
  }

  // Who else is typing in a room, in the order they started.
  typingIn(roomId: string): { id: string; name: string }[] {
    const now = Date.now();
    return [...(this.typers.get(roomId) ?? [])]
      .filter(([, t]) => t.until > now)
      .map(([id, t]) => ({ id, name: t.name }));
  }

  // Tells the room whether I am typing: an announcement repeats at most every TYPING_EVERY
  // while on, and one for another room, or turning off, sends `typing: 0` first.
  typing(roomId: string, on: boolean) {
    const ws = this.ws;
    if (!this.activity || !this.canWrite || !ws || ws.readyState !== WebSocket.OPEN) return;
    const sent = this.typingSent;
    if (sent.room && (!on || sent.room !== roomId)) {
      ws.send(JSON.stringify({ method: "activity", params: { room_id: sent.room, typing: 0 } }));
      this.typingSent = { room: "", at: 0 };
    }
    if (!on || !roomId) return;
    const now = Date.now();
    if (this.typingSent.room === roomId && now - this.typingSent.at < TYPING_EVERY) return;
    ws.send(
      JSON.stringify({ method: "activity", params: { room_id: roomId, typing: TYPING_SECONDS } }),
    );
    this.typingSent = { room: roomId, at: now };
  }

  // Stops my announcement when the timeline in view is another room.
  typingOnlyIn(roomId: string) {
    if (this.typingSent.room && this.typingSent.room !== roomId) this.typing(roomId, false);
  }

  // An `activity` frame: typing starts or stops; a read cursor alone changes nothing here.
  private activityFrame(p: WireActivity) {
    if (p.typing === undefined) return;
    const id = String(p.from?.user_id ?? "");
    if (!id || id === this.me?.id) return;
    const roomId = String(p.room_id ?? "general");
    const secs = Math.min(TYPING_MAX, num(p.typing));
    let room = this.typers.get(roomId);
    if (secs > 0) {
      if (!room) this.typers.set(roomId, (room = new Map()));
      const name =
        typeof p.from?.name === "string" && p.from.name
          ? p.from.name
          : (this.users.get(id)?.name ?? id);
      room.set(id, { name, until: Date.now() + secs * 1000 });
    } else if (!room?.delete(id)) return;
    this.typingChanged();
  }

  private stopTyper(roomId: string, id: string) {
    if (this.typers.get(roomId)?.delete(id)) this.typingChanged();
  }

  // Drops lapsed announcements, wakes again at the next to lapse, and tells listeners.
  private typingChanged() {
    const now = Date.now();
    let next = Infinity;
    for (const [roomId, room] of this.typers) {
      for (const [id, t] of room) {
        if (t.until <= now) room.delete(id);
        else next = Math.min(next, t.until);
      }
      if (!room.size) this.typers.delete(roomId);
    }
    clearTimeout(this.typingTimer);
    if (next < Infinity)
      this.typingTimer = window.setTimeout(() => this.typingChanged(), next - now + 20);
    this.typingListeners.forEach((fn) => fn());
  }

  // Messages as they arrive live (not history), for notifications.
  onArrive(fn: (m: Message) => void) {
    this.arrivals.add(fn);
    return () => void this.arrivals.delete(fn);
  }

  // Changes arrive in bursts (a history page, a room_update); listeners hear once per task.
  private changed() {
    if (this.queued) return;
    this.queued = true;
    queueMicrotask(() => {
      this.queued = false;
      this.listeners.forEach((fn) => fn());
    });
  }

  // ---------- connection ----------

  connect(config: ApronConfig) {
    this.disconnect(false);
    this.config = config;
    saveConfig(config);
    this.server = config.url;
    // A new server: start empty until it lists its own rooms.
    this.rooms.clear();
    this.messages.clear();
    this.loading.clear();
    this.loadingOlder.clear();
    this.pages.clear();
    this.deleted.clear();
    this.placed.clear();
    this.tallies.clear();
    this.tallyQueue = [];
    this.memberEvents.clear();
    this.memberSeen.clear();
    this.threadsLoaded.clear();
    this.sealed.clear();
    this.me = null;
    this.active = "";
    this.open();
  }

  // Closes the connection; `forget` drops the saved server too.
  disconnect(forget = true) {
    clearTimeout(this.retryTimer);
    clearInterval(this.ping);
    this.config = null;
    this.emojiExt = false;
    this.clearEmojiCatalog();
    const ws = this.ws;
    this.ws = null;
    ws?.close();
    this.failPending("Disconnected");
    if (forget) saveConfig(null);
    this.status = "offline";
    this.error = "";
    this.rooms.clear();
    this.users.clear();
    this.messages.clear();
    this.loading.clear();
    this.loadingOlder.clear();
    this.pages.clear();
    this.deleted.clear();
    this.placed.clear();
    this.tallies.clear();
    this.tallyQueue = [];
    this.memberEvents.clear();
    this.memberSeen.clear();
    this.threadsLoaded.clear();
    this.sealed.clear();
    this.me = null;
    this.changed();
  }

  // Connects to a server by its address: one this device knows signs in with its token,
  // one it does not comes in as a guest under my display name.
  switchServer(url: string) {
    const saved = savedConfig();
    const token =
      recentServers().find((r) => r.url === url)?.token ??
      (saved.url === url ? saved.token : undefined);
    this.connect({ url, name: this.me?.name ?? saved.name, ...(token ? { token } : {}) });
  }

  // Connects to the saved server, if any and not already connected.
  ensure() {
    if (this.ws || this.config) return;
    this.connect(savedConfig());
  }

  private open() {
    const config = this.config;
    if (!config) return;
    let ws: WebSocket;
    try {
      ws = new WebSocket(config.url);
    } catch (e) {
      this.status = "offline";
      this.error = `Not a WebSocket URL: ${config.url}`;
      this.changed();
      return;
    }
    this.ws = ws;
    this.authed = false;
    this.status = "connecting";
    this.error = "";
    this.changed();
    ws.onmessage = (e) => {
      if (this.ws !== ws) return;
      let frame: Frame;
      try {
        frame = JSON.parse(String(e.data));
      } catch {
        return;
      }
      this.receive(frame);
    };
    ws.onclose = (e) => {
      if (this.ws !== ws) return;
      this.ws = null;
      clearInterval(this.ping);
      this.failPending("Connection closed");
      this.typingSent = { room: "", at: 0 };
      if (this.typers.size) {
        this.typers.clear();
        this.typingChanged();
      }
      this.status = "offline";
      this.error ||= e.reason || "The server closed the connection.";
      this.changed();
      // Back off: 1s, 2s, 4s … up to 30s.
      const delay = Math.min(30_000, 1000 * 2 ** this.retry++);
      this.retryTimer = window.setTimeout(() => this.open(), delay);
    };
    ws.onerror = () => {
      if (this.ws === ws) this.error = `Could not reach ${config.url}`;
    };
  }

  private failPending(reason: string) {
    for (const p of this.pending.values()) p.reject(new Error(reason));
    this.pending.clear();
  }

  private call(method: string, params: Record<string, unknown> = {}): Promise<WireResult> {
    const ws = this.ws;
    if (!ws || ws.readyState !== WebSocket.OPEN) return Promise.reject(new Error("Not connected"));
    const id = `gsn-${Date.now().toString(36)}-${++this.seq}`;
    return new Promise<WireResult>((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ method, id, params }));
    });
  }

  private receive(frame: Frame) {
    if (frame.id !== undefined && !frame.method) {
      const p = this.pending.get(frame.id);
      if (!p) return;
      this.pending.delete(frame.id);
      if (frame.error) {
        // A server without the permissions extension can still refuse a read-only guest.
        const guest =
          (frame.error.code === -32001 || frame.error.code === "denied") &&
          /guest|sign in|read/i.test(frame.error.message ?? "");
        if (guest) {
          this.canWrite = false;
          this.changed();
        }
        p.reject(Object.assign(new Error(frame.error.message), { guest }));
      } else p.resolve(frame.result ?? {});
      return;
    }
    const params: object = frame.params ?? {};
    switch (frame.method) {
      case "server":
        return void this.signIn(params);
      case "room_update":
        return this.roomUpdate(params);
      case "message":
        return this.addMessages([params as WireMessage], true);
      case "reactions":
        return this.addReactions([params as WireReactions]);
      case "activity":
        return this.activityFrame(params);
      case "user": {
        const { you, new: user } = params as { you?: WireUser; new?: WireUser };
        for (const u of [you, user]) if (u) this.addUsers([u]);
        if (you) this.mergeYou(you);
        return this.changed();
      }
    }
  }

  // A `server` frame: on a new connection, sign in; later ones (a server MAY send one after
  // a sign-in) only refresh what the server offers.
  private async signIn(server: WireServer) {
    if (num(server.apron) < 10) {
      this.error = "This server speaks an older Apron protocol.";
    }
    clearInterval(this.ping);
    const every = Math.max(5, num(server.ping) || 30) * 1000;
    this.ping = window.setInterval(() => this.ws?.send(JSON.stringify({ method: "ping" })), every);
    const list = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);
    const auth = list(server.auth);
    this.info = {
      title: typeof server.title === "string" ? server.title : "",
      description: typeof server.description === "string" ? server.description : "",
      welcome: typeof server.welcome === "string" ? server.welcome : "",
      avatar: typeof server.avatar === "string" ? server.avatar : "",
      auth,
      signup: Array.isArray(server.signup) ? list(server.signup) : auth,
      apron: num(server.apron),
    };
    if (this.config)
      updateRecent(this.config.url, {
        title: this.info.title,
        avatar: this.info.avatar,
        at: Date.now(),
        token: this.config.token,
      });
    this.permissionsExt = list(server.capabilities).includes("ext:permissions");
    this.commands = list(server.capabilities).includes("command");
    this.emojiExt = list(server.capabilities).includes("ext:emoji");
    this.activity = list(server.capabilities).includes("activity");
    const catalog = server.ext?.emoji?.catalog_url;
    if (this.emojiExt && typeof catalog === "string" && catalogAllowed(catalog))
      this.loadEmoji(catalog);
    else this.clearEmojiCatalog();
    this.passkeys = this.offers("webauthn");
    if (this.authed) return this.changed();
    const token = this.config?.token;
    if (token && auth.includes("token")) {
      try {
        return await this.afterAuth(
          await this.call("auth", this.named({ scheme: "token", token })),
          "token",
        );
      } catch {
        // An expired or revoked token: forget it and come in as a guest.
        this.saveToken("");
      }
    }
    if (!this.offers("guest")) {
      this.status = "offline";
      this.error = "Sign in to this server: it does not offer guest access.";
      this.changed();
      return;
    }
    try {
      await this.afterAuth(await this.call("auth", this.named({ scheme: "guest" })), "guest");
    } catch (e) {
      this.status = "offline";
      this.error = (e as Error).message;
      this.changed();
    }
  }

  // Fetches the custom emoji catalog; a new frame with the same URL keeps what is loaded.
  private loadEmoji(url: string) {
    if (url === this.emojiCatalog?.url) return;
    const request = { url };
    this.emojiCatalog = request;
    this.emojiCatalogStatus = "loading";
    this.changed();
    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((cat: unknown) => {
        if (this.emojiCatalog !== request) return;
        if (!cat || typeof cat !== "object" || Array.isArray(cat))
          throw new Error("Invalid emoji catalog");
        const next = new Map<string, CustomEmoji>();
        for (const [key, e] of Object.entries(
          cat as Record<string, Record<string, unknown> | null>,
        )) {
          if (!/^:[A-Za-z0-9_+-]+:$/.test(key) || typeof e?.url !== "string") continue;
          next.set(key, {
            url: e.url,
            alt: typeof e.alt === "string" ? e.alt : undefined,
            width: num(e.width) || undefined,
            height: num(e.height) || undefined,
            staticUrl: typeof e.static_url === "string" ? e.static_url : undefined,
            category: typeof e.category === "string" ? e.category : undefined,
            tags: Array.isArray(e.tags) ? e.tags.map(String) : [],
            hidden: e.hidden === true,
          });
        }
        this.emoji = next;
        this.emojiCatalogStatus = "ready";
        this.changed();
      })
      .catch(() => {
        // Try again with the next server frame.
        if (this.emojiCatalog !== request) return;
        this.emojiCatalog = null;
        this.emojiCatalogStatus = "error";
        this.changed();
      });
  }

  private clearEmojiCatalog() {
    this.emojiCatalog = null;
    this.emojiCatalogStatus = "unavailable";
    if (this.emoji.size) this.emoji = new Map();
  }

  private offers(scheme: string) {
    return !!this.info && (this.info.auth.includes(scheme) || this.info.signup.includes(scheme));
  }

  private named(params: Record<string, unknown>) {
    const name = this.config?.name.trim();
    return name ? { ...params, name } : params;
  }

  private saveToken(token: string) {
    if (!this.config) return;
    const { token: _, ...rest } = this.config;
    this.config = token ? { ...rest, token } : rest;
    saveConfig(this.config);
    updateRecent(this.config.url, { token, at: Date.now() });
  }

  // Who the connection is now: start again from that identity's rooms.
  private async afterAuth(result: WireResult, scheme: SignInScheme) {
    if (!result?.you) throw new Error("The server did not sign you in.");
    if (typeof result.token === "string" && result.token) this.saveToken(result.token);
    this.authed = true;
    this.signedInWith = scheme;
    this.canWrite = true;
    const you = result.you;
    this.me = null;
    this.addUsers([you]);
    this.mergeYou(you);
    this.rooms.clear();
    this.messages.clear();
    this.loading.clear();
    this.loadingOlder.clear();
    this.pages.clear();
    this.deleted.clear();
    this.placed.clear();
    this.tallies.clear();
    this.tallyQueue = [];
    this.memberEvents.clear();
    this.memberSeen.clear();
    this.threadsLoaded.clear();
    this.sealed.clear();
    try {
      const list = await this.call("room_list", { members: true });
      this.addUsers(list.users ?? []);
      this.addRooms(list.joined ?? [], true);
      this.addRooms(list.not_joined ?? [], false);
      this.status = "connected";
      this.error = "";
      this.retry = 0;
      if (this.rooms.has(this.active)) void this.load(this.active);
    } catch (e) {
      this.status = "offline";
      this.error = (e as Error).message;
    }
    this.changed();
  }

  // ---------- signing in ----------

  // Signs in with a bearer token (from /invite-device, or another client).
  async signInToken(token: string) {
    if (!this.offers("token")) throw new Error("This server does not take tokens.");
    const result = await this.call("auth", this.named({ scheme: "token", token }));
    if (!result?.you) throw new Error("The server did not accept that token.");
    if (!result.token) this.saveToken(token);
    await this.afterAuth(result, "token");
  }

  // Back to a guest: forget any token and connect again.
  signInGuest(name: string) {
    if (!this.config) return;
    const { token: _, ...rest } = this.config;
    this.connect({ ...rest, name });
  }

  // A passkey ceremony (§4.10): `login` with a saved passkey, or `register` a new one
  // (on a guest connection, the passkey is added to that guest's account).
  async signInPasskey(action: "login" | "register", name = "") {
    if (!this.passkeys) throw new Error("This server does not offer passkeys.");
    if (!window.PublicKeyCredential || !navigator.credentials)
      throw new Error("This browser cannot use passkeys here (they need https or localhost).");
    const begin = await this.call("auth", {
      scheme: "webauthn",
      action,
      step: "begin",
      ...(action === "register" && name.trim() ? { name: name.trim() } : {}),
    });
    if (typeof begin?.challenge_id !== "string" || !begin.public_key)
      throw new Error("The server's passkey challenge was missing; try again.");
    const options = begin.public_key;
    const rp = rpIdOf(options, this.server, action);
    let credential: Credential | null;
    try {
      credential =
        action === "register"
          ? await navigator.credentials.create({ publicKey: creationOptions(options) })
          : await navigator.credentials.get({
              publicKey: requestOptions(options),
              mediation: "optional",
            });
    } catch (e) {
      const err = e as DOMException;
      if (err.name === "NotAllowedError") {
        // Browsers give the same error for a key with no passkey here as for a closed prompt.
        if (action === "register") throw new Error("The passkey prompt was closed or timed out.");
        throw Object.assign(
          new Error(
            `No passkey for ${rp} was used. If this key doesn't have one yet, create an account first.`,
          ),
          { code: "no-passkey" },
        );
      }
      // A passkey belongs to its domain: a page elsewhere may use it only if that domain
      // lists the page as a related origin.
      const page = window.location.hostname;
      if (err.name === "SecurityError" && page !== rp && !page.endsWith(`.${rp}`))
        throw new Error(
          `Passkeys for ${rp} can't be used on ${page}. Sign in with a token from that server instead (try /invite-device there).`,
        );
      throw new Error(err.message || "The passkey did not work.");
    }
    if (!credential) throw new Error("No passkey was chosen.");
    const result = await this.call("auth", {
      scheme: "webauthn",
      action,
      step: "finish",
      challenge_id: begin.challenge_id,
      credential: credentialJSON(credential as PublicKeyCredential),
    });
    if (name.trim() && this.config) {
      this.config = { ...this.config, name: name.trim() };
      saveConfig(this.config);
    }
    await this.afterAuth(result, "webauthn");
  }

  // ---------- merging ----------

  private addUsers(list: (WireUser | undefined)[]) {
    for (const u of list) {
      if (!u?.user_id) continue;
      const id = String(u.user_id);
      const prev = this.users.get(id);
      this.users.set(id, {
        id,
        name: String(u.name ?? prev?.name ?? id),
        status: typeof u.status === "string" ? u.status : (prev?.status ?? ""),
        ...profileFields(u, prev),
      });
    }
  }

  // `you`: my own user object, whose status is the one I chose.
  private mergeYou(you: WireUser) {
    const prev = this.me;
    const id = String(you.user_id ?? prev?.id ?? "");
    if (!id) return;
    if (you.ext && typeof you.ext === "object")
      this.canWrite = !this.permissionsExt || you.ext.permissions?.write !== false;
    this.me = {
      id,
      name: String(you.name ?? prev?.name ?? id),
      status: typeof you.status === "string" ? you.status : (prev?.status ?? "online"),
      ...profileFields(you, prev ?? undefined),
    };
    const shown = this.users.get(id);
    if (shown)
      this.users.set(id, {
        ...shown,
        name: this.me.name,
        avatar: this.me.avatar,
        bio: this.me.bio,
        roles: this.me.roles,
      });
  }

  // Changes my profile; the server answers with the whole of `you`.
  async updateProfile(change: ProfileChange) {
    const params: Record<string, unknown> = {};
    if (change.name !== undefined) params.name = change.name;
    if (change.avatar !== undefined) params.avatar = change.avatar;
    if (change.status !== undefined) params.status = change.status;
    if (change.bio !== undefined) params.ext = { bio: change.bio || null };
    const result = await this.call("me", params);
    if (result?.you) this.mergeYou(result.you);
    if (change.name !== undefined && this.config) {
      // The next sign-in asks for the same name.
      this.config = { ...this.config, name: change.name };
      saveConfig(this.config);
    }
    this.changed();
  }

  private addRooms(list: WireRoom[], joined: boolean) {
    for (const r of list) {
      if (!r?.room_id) continue;
      const id = String(r.room_id);
      const prev = this.rooms.get(id);
      const members = prev?.members ?? new Set<string>();
      if (Array.isArray(r.members)) {
        members.clear();
        for (const m of r.members) {
          if (!m?.user_id) continue;
          members.add(String(m.user_id));
          this.addUsers([m]);
        }
      }
      this.rooms.set(id, {
        id,
        // A room record carries all of its client fields (room_set replaces them), so a
        // missing title or description is an empty one.
        title: typeof r.title === "string" && r.title.trim() ? r.title : "Untitled",
        description: typeof r.description === "string" ? r.description : "",
        parent: r.parent_room_id ? String(r.parent_room_id) : prev?.parent,
        private: r.private === true || !!prev?.private,
        joined: joined || !!prev?.joined,
        latest: Math.max(num(r.latest_log_id), prev?.latest ?? 0),
        unread: prev?.unread ?? 0,
        members,
        root: typeof r.ext?.gsn_root === "string" ? r.ext.gsn_root : prev?.root,
      });
    }
  }

  // Membership records as feed events; each record once, whichever way it arrived.
  private addMemberEvents(list: WireMembership[]) {
    for (const m of list) {
      if (!m?.room_id || !Array.isArray(m.members)) continue;
      const room = String(m.room_id);
      const log = num(m.log_id) || Date.now();
      const key = `${room}:${log}`;
      if (this.memberSeen.has(key)) continue;
      this.memberSeen.add(key);
      const event: MemberEvent = { log, room, joined: [], left: [] };
      for (const entry of m.members) {
        const u = entry?.user;
        if (!u?.user_id) continue;
        const who = { id: String(u.user_id), name: String(u.name ?? u.user_id) };
        (entry.joined ? event.joined : event.left).push(who);
      }
      if (!event.joined.length && !event.left.length) continue;
      const events = this.memberEvents.get(room) ?? [];
      events.push(event);
      events.sort((a, b) => a.log - b.log);
      this.memberEvents.set(room, events);
    }
  }

  private roomUpdate(p: WireRoomUpdate) {
    this.addUsers(p.users ?? []);
    this.addRooms(p.joined ?? [], true);
    // Renames and description changes, and threads appearing in rooms the user is in.
    this.addRooms(p.updated ?? [], false);
    for (const r of p.left ?? []) {
      const room = this.rooms.get(String(r.room_id));
      if (room) room.joined = false;
    }
    this.addMemberEvents(p.memberships ?? []);
    for (const m of p.memberships ?? []) {
      const room = this.rooms.get(String(m.room_id));
      if (!room) continue;
      for (const entry of m.members ?? []) {
        const id = entry?.user?.user_id;
        if (!id) continue;
        this.addUsers([entry.user]);
        if (entry.joined) room.members.add(String(id));
        else room.members.delete(String(id));
      }
    }
    this.changed();
  }

  private addMessages(list: WireMessage[], arriving: boolean) {
    for (const m of list) {
      if (m?.from?.user_id === "~private" && !m.message_id) {
        this.notice(
          String(m.room_id ?? this.active),
          typeof m.body?.text === "string" ? m.body.text : "",
          m.from,
        );
        continue;
      }
      if (!m?.message_id || !m.room_id) continue;
      const roomId = String(m.room_id);
      const id = String(m.message_id);
      const log = num(m.log_id) || num(m.message_id);
      // A snapshot from before the message was moved away (the old room's history keeps it).
      const placed = this.placed.get(id);
      if (placed && placed.room !== roomId && placed.log > log) continue;
      if (!placed || placed.log <= log) this.placed.set(id, { room: roomId, log });
      // A move lands a snapshot in the new room; take the message from wherever it was. One
      // moved from a private room to a wider one does not name the room it came from.
      let was: Message | undefined;
      for (const [rid, msgs] of this.messages) {
        if (rid === roomId) continue;
        const i = msgs.findIndex((x) => x.id === id);
        if (i >= 0) was = msgs.splice(i, 1)[0];
      }
      const moved = !!was || (!!m.prev_room_id && String(m.prev_room_id) !== roomId);
      // A message from someone ends their typing there; one moved in is not news.
      const fresh = arriving && !moved;
      if (fresh && m.from?.user_id) this.stopTyper(roomId, String(m.from.user_id));
      const msgs = this.messages.get(roomId);
      const room = this.rooms.get(roomId);
      if (room) room.latest = Math.max(room.latest, num(m.log_id));
      if (m.from) this.addUsers([m.from]);
      const i = msgs ? msgs.findIndex((x) => x.id === id) : -1;
      if (m.deleted) {
        this.deleted.set(id, Math.max(log, this.deleted.get(id) ?? 0));
        if (msgs && i >= 0) msgs.splice(i, 1);
        continue;
      }
      // Pages arrive newest first, so an older page may hold earlier snapshots of messages
      // already shown (before an edit), or of ones deleted since.
      if ((this.deleted.get(id) ?? 0) > log) continue;
      if (msgs && i >= 0 && msgs[i].log > log) continue;
      const prev = msgs && i >= 0 ? msgs[i] : was;
      const message: Message = {
        id,
        room: roomId,
        from: {
          id: String(m.from?.user_id ?? ""),
          name: String(m.from?.name ?? m.from?.user_id ?? ""),
        },
        at: prev?.at ?? (num(m.message_id) || num(m.log_id)),
        text: typeof m.body?.text === "string" ? m.body.text : "",
        replyTo: m.reply_to?.message_id ? String(m.reply_to.message_id) : undefined,
        reactions: prev?.reactions ?? new Map(),
        embeds: embedsOf(m.body, m.ext?.gsn_link_previews),
        body: m.body && typeof m.body === "object" ? m.body : undefined,
        // Edited: seen changing here, or a later snapshot of a message with no embeds (an
        // upload's finishing write is a later snapshot too, so those show only edits seen; so
        // is a move).
        edited: prev
          ? prev.edited || prev.text !== (typeof m.body?.text === "string" ? m.body.text : "")
          : log > num(m.message_id) && !moved && !embedsOf(m.body).length,
        log,
        reactionLog: prev?.reactionLog ?? new Map(),
      };
      if (!msgs) {
        // Not loaded yet: it will come with the history; count it as unread meanwhile.
        if (fresh && room) room.unread++;
        if (fresh) this.arrivals.forEach((fn) => fn(message));
        continue;
      }
      if (i >= 0) msgs[i] = message;
      else {
        if (fresh) this.arrivals.forEach((fn) => fn(message));
        msgs.push(message);
        msgs.sort((a, b) => order(a) - order(b));
        if (fresh && room && roomId !== this.active && message.from.id !== this.me?.id)
          room.unread++;
      }
    }
    this.changed();
  }

  private addReactions(list: WireReactions[]) {
    for (const r of list) {
      for (const tally of this.tallies.values())
        if (tally.has(String(r.message_id))) tally.addReactions(r);
      const msg = this.findMessage(String(r.message_id));
      if (!msg) continue;
      const log = num(r.log_id);
      for (const entry of r.reactions ?? []) {
        const uid = entry?.from?.user_id;
        if (!uid) continue;
        // A set from an older page is already superseded.
        if ((msg.reactionLog.get(String(uid)) ?? 0) > log) continue;
        msg.reactionLog.set(String(uid), log);
        const emojis = Array.isArray(entry.emojis) ? entry.emojis.map(String) : [];
        if (emojis.length) msg.reactions.set(String(uid), emojis);
        else msg.reactions.delete(String(uid));
      }
    }
    this.changed();
  }

  findMessage(id: string): Message | undefined {
    for (const msgs of this.messages.values()) {
      const m = msgs.find((x) => x.id === id);
      if (m) return m;
    }
  }

  // ---------- actions ----------

  // The timeline in view: its unread count clears and its history loads.
  get activeRoom() {
    return this.active;
  }

  setActive(roomId: string) {
    this.active = roomId;
    if (!roomId) return;
    const room = this.rooms.get(roomId);
    if (room && room.unread) {
      room.unread = 0;
      this.changed();
    }
    if (!this.messages.has(roomId)) void this.load(roomId);
  }

  // Apron lists a room's threads only on request (room_list with parent_room_id), and only to
  // its members, so opening a room joins it and asks for them once per connection.
  async loadThreads(roomId: string) {
    if (this.status !== "connected" || this.threadsLoaded.has(roomId)) return;
    this.threadsLoaded.add(roomId);
    this.loadingThreads.add(roomId);
    try {
      const room = this.rooms.get(roomId);
      if (room && !room.joined) await this.joinOrRead(roomId);
      const list = await this.call("room_list", { parent_room_id: roomId, members: true });
      this.addUsers(list.users ?? []);
      this.addRooms(list.joined ?? [], true);
      this.addRooms(list.not_joined ?? [], false);
    } catch (e) {
      // A guest refused stays refused this connection: asked once, not on every redraw.
      if (refusesGuest(e)) this.sealed.add(roomId);
      else {
        this.threadsLoaded.delete(roomId);
        this.error = (e as Error).message;
      }
    } finally {
      this.loadingThreads.delete(roomId);
    }
    this.changed();
  }

  // Reads the inquiries' logs for the forum, a few at a time: each from where it was last read
  // to, and only when something came since. Nothing is joined for it.
  loadTallies(roomIds: string[]) {
    if (this.status !== "connected") return;
    for (const id of roomIds) {
      const tally = this.tallies.get(id) ?? new Tally(id);
      this.tallies.set(id, tally);
      if (tally.loading || (tally.latest && tally.latest >= (this.rooms.get(id)?.latest ?? 0)))
        continue;
      tally.loading = true;
      this.tallyQueue.push(id);
    }
    while (this.tallying < TALLY_REQUESTS && this.tallyQueue.length)
      void this.readTally(this.tallyQueue.shift()!);
  }

  private async readTally(roomId: string) {
    const tally = this.tallies.get(roomId);
    if (!tally) return;
    this.tallying++;
    // Nothing newer than this is asked for again, whether or not it could be read.
    const latest = this.rooms.get(roomId)?.latest || 1;
    try {
      for (let page = 0; page < TALLY_PAGES; page++) {
        const h = await this.call("history", {
          room_id: roomId,
          after: String(tally.last + 1),
          limit: TALLY_PAGE,
        });
        // Records keep people as they were then: only those not known yet.
        const people = [
          ...(h.memberships ?? []).flatMap((m) => (m.members ?? []).map((x) => x.user)),
          ...(h.messages ?? []).map((m) => m.from),
        ];
        this.addUsers(people.filter((u) => u?.user_id && !this.users.has(String(u.user_id))));
        tally.addPage(h);
        tally.more = !!h.more;
        if (!h.more) break;
      }
    } catch {
      // Listed by its room record alone.
    } finally {
      tally.latest = latest;
      tally.loading = false;
      this.tallying--;
      if (this.tallyQueue.length) void this.readTally(this.tallyQueue.shift()!);
      this.changed();
    }
  }

  // Votes on an inquiry, up (1) or down (-1), in place of my other vote, or takes that vote
  // back: one of my reactions to its first message.
  async toggleVote(roomId: string, vote: 1 | -1) {
    const tally = this.tallies.get(roomId);
    const opening = tally?.opening;
    if (!tally || !opening || !this.me) return;
    const me = this.me.id;
    const { emojis, log } = tally.reactionsBy(opening.id, me);
    const next = withVote(emojis, voteIn(emojis) === vote ? 0 : vote);
    await this.call("reactions", { message_id: opening.id, emojis: next });
    // The broadcast carries it too, but only to the inquiry's members; it stands over this.
    tally.setReactions(opening.id, me, next, log);
    this.changed();
  }

  // Votes on any loaded message, up (1) or down (-1), in place of my other vote, or takes that
  // vote back. The inquiry's tally follows, so the forum's points agree.
  async voteMessage(messageId: string, vote: 1 | -1) {
    const msg = this.findMessage(messageId);
    if (!msg || !this.me) return;
    const me = this.me.id;
    const emojis = msg.reactions.get(me) ?? [];
    const next = withVote(emojis, voteIn(emojis) === vote ? 0 : vote);
    await this.call("reactions", { message_id: messageId, emojis: next });
    const tally = this.tallies.get(msg.room);
    tally?.setReactions(messageId, me, next, tally.reactionsBy(messageId, me).log);
    this.changed();
  }

  // One page of history: what it holds, and where the next older one ends.
  private addPage(roomId: string, h: WireHistory) {
    this.addUsers((h.memberships ?? []).flatMap((m) => (m.members ?? []).map((x) => x.user)));
    this.addMemberEvents(h.memberships ?? []);
    this.addMessages(h.messages ?? [], false);
    this.addReactions(h.reactions ?? []);
    const first = num(h.first_log_id);
    this.pages.set(roomId, { before: first - 1, more: !!h.more && first > 0 });
  }

  // The newest log position not yet loaded below the loaded pages (0 when all is loaded).
  // Anything older, such as an edit's snapshot of an old message, waits for its own page.
  frontier(roomId: string) {
    const page = this.pages.get(roomId);
    return page?.more ? page.before : 0;
  }

  // Whether a loaded timeline has older messages to fetch.
  hasOlder(roomId: string) {
    return !!this.pages.get(roomId)?.more;
  }

  // The page before the oldest loaded; one request at a time per timeline.
  async loadOlder(roomId: string) {
    const page = this.pages.get(roomId);
    if (this.status !== "connected" || !page?.more || this.loadingOlder.has(roomId)) return;
    this.loadingOlder.add(roomId);
    this.changed();
    try {
      const h = await this.call("history", {
        room_id: roomId,
        before: String(page.before),
        limit: PAGE,
      });
      // A reconnect may have reloaded the timeline meanwhile.
      if (this.pages.get(roomId) === page) this.addPage(roomId, h);
    } catch (e) {
      this.error = (e as Error).message;
    } finally {
      this.loadingOlder.delete(roomId);
      this.changed();
    }
  }

  // Joins a room before reading it. A guest the server will not let join may still be let
  // read: then the join is skipped and the read goes ahead without it.
  private async joinOrRead(roomId: string) {
    const room = this.rooms.get(roomId);
    try {
      await this.call("room_join", { room_id: roomId });
      if (room) room.joined = true;
    } catch (e) {
      if (!refusesGuest(e)) throw e;
    }
  }

  async load(roomId: string) {
    if (this.status !== "connected" || this.loading.has(roomId) || this.sealed.has(roomId)) return;
    this.loading.add(roomId);
    this.changed();
    try {
      const room = this.rooms.get(roomId);
      if (room && !room.joined) await this.joinOrRead(roomId);
      const h = await this.call("history", { room_id: roomId, limit: PAGE });
      this.messages.set(roomId, []);
      this.addPage(roomId, h);
    } catch (e) {
      // Not let join nor read: sealed to this guest. The view says so; nothing asks again.
      if (refusesGuest(e)) this.sealed.add(roomId);
      else this.error = (e as Error).message;
    } finally {
      this.loading.delete(roomId);
      this.changed();
    }
  }

  // Shows a `~private` notice in a room's timeline, for this session only: a command's
  // reply from the server, or its error from here.
  notice(roomId: string, text: string, from?: { user_id?: string; name?: string }) {
    const msgs = this.messages.get(roomId);
    if (!msgs || !text) return;
    msgs.push({
      id: `~private-${++this.notices}`,
      room: roomId,
      from: { id: "~private", name: String(from?.name ?? "Only you") },
      at: Date.now(),
      text,
      reactions: new Map(),
      embeds: [],
      log: 0,
      reactionLog: new Map(),
      notice: true,
    });
    msgs.sort((a, b) => order(a) - order(b));
    this.changed();
  }

  // Takes a `~private` notice off its timeline: it was never logged, so nothing else changes.
  dismissNotice(id: string) {
    for (const msgs of this.messages.values()) {
      const i = msgs.findIndex((m) => m.notice && m.id === id);
      if (i < 0) continue;
      msgs.splice(i, 1);
      this.changed();
      return;
    }
  }

  // Sends a message; files go up as `upload` embeds. The server answers with a one-time
  // write URL per file, which takes the bytes by PUT, then rebroadcasts the message with
  // each file's hosted url.
  send(
    roomId: string,
    text: string,
    replyTo?: string,
    files: { file: Blob; name: string }[] = [],
    links: Embed[] = [],
  ) {
    return this.post("message", roomId, text, replyTo, files, [], links);
  }

  // Runs a slash command (§4.1): the same params as a message, nothing posted. Replies come
  // back as `~private` notices; files are its arguments (such as `/avatar` with an image).
  command(
    roomId: string,
    text: string,
    replyTo?: string,
    files: { file: Blob; name: string }[] = [],
    mentions: string[] = [],
  ) {
    return this.post("command", roomId, text, replyTo, files, mentions);
  }

  // Who a message mentions (§3.5): each "@user_id" in it of a user this client knows,
  // outside code and links, where it does not read as a mention either. A command's
  // mentions are its arguments (such as /kick @user) and notify no one.
  private mentionsIn(text: string, named: string[] = []) {
    const prose = text.replace(/```[\s\S]*?(```|$)|`[^`\n]+`|https?:\/\/[^\s\u200b]+/g, " ");
    return [
      ...new Set([
        ...named,
        ...[...prose.matchAll(MENTION)].map((m) => m[1]).filter((id) => this.users.has(id)),
      ]),
    ].slice(0, 256);
  }

  private async post(
    method: "message" | "command",
    roomId: string,
    text: string,
    replyTo?: string,
    files: { file: Blob; name: string }[] = [],
    named: string[] = [],
    links: Embed[] = [],
  ) {
    // Thumbnail bytes use the standard upload flow. The extension references
    // their positions until Apron has assigned opaque embed IDs.
    const thumbnails = links.filter((e) => e.imageFile && e.image);
    const uploads = [
      ...files,
      ...thumbnails.map((e) => ({
        file: e.imageFile!,
        name: `Link preview.${e.imageFile!.type.split("/")[1] || "png"}`,
      })),
    ];
    links = links.map((e) => {
      const index = thumbnails.indexOf(e);
      return index < 0 ? e : { ...e, imageEmbedIndex: files.length + index };
    });
    const body: Record<string, unknown> = { text };
    const ids = this.mentionsIn(text, named);
    if (ids.length) body.mentions = ids;
    if (uploads.length || links.length)
      body.embeds = [
        ...uploads.map((f) => ({ kind: "upload", title: f.name })),
        ...links.map(linkEmbedBody),
      ];
    // Without a room, a command runs in the server's default room.
    const params: Record<string, unknown> = roomId ? { room_id: roomId, body } : { body };
    if (links.length) params.ext = { gsn_link_previews: linkPreviewExt(links) };
    if (replyTo) params.reply_to = { message_id: replyTo };
    const result = await this.call(method, params);
    await this.writeFiles(uploads, result);
  }

  private async writeFiles(files: { file: Blob; name: string }[], result: WireResult) {
    const writes = Array.isArray(result?.embeds) ? result.embeds : [];
    const failed: string[] = [];
    await Promise.all(
      files.map(async (f, i) => {
        const url = writes[i]?.write_url;
        if (!url) return failed.push(f.name);
        try {
          const res = await fetch(url, {
            method: "PUT",
            body: f.file,
            headers: f.file.type ? { "Content-Type": f.file.type } : {},
          });
          if (!res.ok) failed.push(`${f.name} (${(await res.text()).trim() || res.status})`);
        } catch {
          failed.push(f.name);
        }
      }),
    );
    if (failed.length) throw new Error(`Could not upload ${failed.join(", ")}.`);
  }

  // Adds or removes one of my reactions; Apron takes my whole emoji set each time.
  async toggleReaction(messageId: string, emoji: string) {
    const msg = this.findMessage(messageId);
    const me = this.me;
    if (!msg || !me) return false;
    const mine = msg.reactions.get(me.id) ?? [];
    const added = !mine.includes(emoji);
    const next = added ? [...mine, emoji] : mine.filter((e) => e !== emoji);
    await this.call("reactions", { message_id: messageId, emojis: next });
    return added;
  }

  // ---------- what roles allow (aprond --role) ----------

  hasRole(role: string) {
    return !!this.me?.roles?.includes(role);
  }

  // Admins and moderators may remove others from any room (the room's creator may too, but
  // the server does not say who that is).
  get canModerate() {
    return this.hasRole("admin") || this.hasRole("moderator");
  }

  // Removes someone from a room with /kick, which posts a notice naming the reason.
  kick(roomId: string, userId: string, reason = "") {
    const line = reason.replace(/\s+/g, " ").trim();
    return this.command(
      roomId,
      `/kick @${userId}${line ? ` ${line}` : ""}`,
      undefined,
      [],
      [userId],
    );
  }

  // Changes the text of one of my messages (§4.2). A save replaces every client field, so it
  // sends back the room, the reply, and the body with its embeds (by embed_id, or they are
  // removed); `ext` left out is kept.
  async editMessage(messageId: string, text: string, links?: Embed[]) {
    const m = this.findMessage(messageId);
    if (!m || m.notice) return;
    const { mentions: _, og: __, ...rest }: WireBody = m.body ?? {};
    const body: Record<string, unknown> = { ...rest, text };
    const uploads: { file: Blob; name: string }[] = [];
    if (links) {
      const old = Array.isArray(m.body?.embeds) ? m.body.embeds : [];
      links = links.map((e) => ({
        ...e,
        imageEmbedId: m.embeds.find((prev) => prev.kind === "link" && prev.url === e.url)
          ?.imageEmbedId,
      }));
      const previousImages = new Set<string | undefined>(
        m.embeds.filter((e) => e.previewImage).map((e) => e.id),
      );
      const keptImages = new Set(links.map((e) => e.imageEmbedId));
      const attachments = old.filter(
        (e) => e.kind !== "link" && (!previousImages.has(e.embed_id) || keptImages.has(e.embed_id)),
      );
      links = links.map((e) => {
        if (e.imageEmbedId || !e.imageFile) return e;
        const index = attachments.length + uploads.length;
        uploads.push({
          file: e.imageFile,
          name: `Link preview.${e.imageFile.type.split("/")[1] || "png"}`,
        });
        return { ...e, imageEmbedIndex: index };
      });
      body.embeds = [
        ...attachments,
        ...uploads.map((f) => ({ kind: "upload", title: f.name })),
        ...links.map((e) => {
          const kept = old.find((prev) => prev.kind === "link" && prev.url === e.url);
          return { ...linkEmbedBody(e), ...(kept?.embed_id ? { embed_id: kept.embed_id } : {}) };
        }),
      ];
    }
    const ids = this.mentionsIn(text);
    if (ids.length) body.mentions = ids;
    const params: Record<string, unknown> = { message_id: messageId, room_id: m.room, body };
    if (links) params.ext = { gsn_link_previews: links.length ? linkPreviewExt(links) : null };
    if (m.replyTo) params.reply_to = { message_id: m.replyTo };
    const result = await this.call("message", params);
    await this.writeFiles(uploads, result);
  }

  // Removes one embed from one of my messages: a save that leaves it out (§4.8.2). A link card
  // goes through editMessage, which also drops its hosted preview image and updates the
  // card metadata in `ext`; any other embed is cut from the body as the server sent it.
  async removeEmbed(messageId: string, embedId: string) {
    const m = this.findMessage(messageId);
    if (!m || m.notice) return;
    const e = m.embeds.find((x) => x.id === embedId);
    if (!e) return;
    if (e.kind === "link")
      return this.editMessage(
        messageId,
        m.text,
        m.embeds.filter((x) => x.kind === "link" && x.id !== embedId),
      );
    const { og: _, ...body }: WireBody = m.body ?? { text: m.text };
    body.embeds = (Array.isArray(m.body?.embeds) ? m.body.embeds : []).filter(
      (raw, i) => String(raw?.embed_id ?? i) !== embedId,
    );
    const params: Record<string, unknown> = { message_id: messageId, room_id: m.room, body };
    if (m.replyTo) params.reply_to = { message_id: m.replyTo };
    await this.call("message", params);
  }

  // Moves one of my messages to another room or thread: a save naming it. A save replaces every
  // client field, so the body goes back as the server sent it (embeds by embed_id) with the
  // reply; `ext` left out is kept, and reactions follow the message.
  async moveMessage(messageId: string, roomId: string) {
    const m = this.findMessage(messageId);
    if (!m || m.notice) throw new Error("That message is no longer here.");
    if (m.room === roomId) return;
    const { og: _, ...body }: WireBody = m.body ?? { text: m.text };
    const params: Record<string, unknown> = { message_id: messageId, room_id: roomId, body };
    if (m.replyTo) params.reply_to = { message_id: m.replyTo };
    await this.call("message", params);
  }

  // Deletes one of my messages (§4.2): a save with `deleted: true`, naming its room, since a
  // save replaces room_id and one left out would move it to general. The server answers with
  // the tombstone, which removes the message here as for anyone else's deletion.
  async deleteMessage(messageId: string) {
    const m = this.findMessage(messageId);
    if (!m || m.notice) return;
    await this.call("message", { message_id: messageId, room_id: m.room, deleted: true });
  }

  // An admin's /server: sets the server's title or description, or clears it back to its flag's.
  setServerText(field: "title" | "description", value: string) {
    return this.command(this.active, `/server ${field}${value.trim() ? ` ${value.trim()}` : ""}`);
  }

  // An admin's /server avatar: with an image, sets it; without, clears it.
  setServerAvatar(file?: File) {
    return this.command(
      this.active,
      "/server avatar",
      undefined,
      file ? [{ file, name: file.name }] : [],
    );
  }

  // /emoji add :name: with an image adds a custom emoji, or replaces one the caller added (an
  // admin replaces any); /emoji remove :name: is an admin's.
  addEmoji(key: string, file: File) {
    return this.command(this.active, `/emoji add ${key}`, undefined, [{ file, name: file.name }]);
  }

  removeEmoji(key: string) {
    return this.command(this.active, `/emoji remove ${key}`);
  }

  // Replaces the room's title and description (room_set replaces client fields; `ext`
  // merges and `private` is kept, so both may be left out).
  async editRoom(roomId: string, title: string, description: string) {
    await this.call("room_set", { room_id: roomId, title, description });
  }

  // Leaves a room; its threads stay listed but stop delivering.
  async leaveRoom(roomId: string) {
    await this.call("room_leave", { room_id: roomId });
    const room = this.rooms.get(roomId);
    if (room) room.joined = false;
    this.threadsLoaded.delete(roomId);
    this.changed();
  }

  // `root`: the message a thread is started from, kept in the room's ext so every client of
  // this site can show the thread under it.
  async createRoom(
    title: string,
    parent?: string,
    root?: string,
    description?: string,
  ): Promise<string> {
    const params: Record<string, unknown> = { title };
    if (description) params.description = description;
    if (parent) params.parent_room_id = parent;
    if (parent && root) params.ext = { gsn_root: root };
    const result = await this.call("room_set", params);
    return String(result.room_id);
  }
}

// Muted rooms, on this device: room id -> until (ms), or -1 for until turned back on.
// A muted room sends no notifications; a muted room's threads are muted with it.
const MUTE_KEY = "gsn-comms-mute";

function readMutes(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(MUTE_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

// The time a room's mute ends (-1: never), or 0 when it is not muted.
export function mutedUntil(roomId: string): number {
  const until = readMutes()[roomId] ?? 0;
  return until === -1 || until > Date.now() ? until : 0;
}

export function isMuted(roomId: string): boolean {
  const parent = comms.rooms.get(roomId)?.parent;
  return !!mutedUntil(roomId) || (!!parent && !!mutedUntil(parent));
}

export function setMute(roomId: string, until: number) {
  const all = readMutes();
  const now = Date.now();
  for (const [id, t] of Object.entries(all)) if (t !== -1 && t <= now) delete all[id];
  if (until) all[roomId] = until;
  else delete all[roomId];
  try {
    localStorage.setItem(MUTE_KEY, JSON.stringify(all));
  } catch {
    // Storage is unavailable: the choice lasts only for this visit.
  }
}

export const comms = new CommsStore();
