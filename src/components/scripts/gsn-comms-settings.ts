/* eslint-disable no-restricted-syntax -- listeners are on dialogs and elements removed on close */
// Preferences for the Chat workspace: a modal over a blurred page, opened from the
// account card at the foot of the side panel (gsn-comms.ts).
// - Profile: status, display name, avatar and bio, set on the Apron server with `me`; the
//   server connection.
// - Notifications: browser notifications for messages arriving while this site is open.
// - Appearance: light, dark, or the system's mode (the site's own theme contract).
// - History: export what this page has loaded as .jsonl.
// - Emoji: the server's custom emoji; add one with an image (/emoji add), and as an admin,
//   replace or remove any (/emoji remove).
// - Server (admins only): the server's title, description and avatar (/server).
// Notification preferences live in localStorage; everything in Profile lives on the server.

import { comms, isMuted, RECENT_KEY, savedConfig, type Message } from "./gsn-comms-store";
import { openSignIn } from "./gsn-comms-signin";

type Section = "profile" | "notifications" | "appearance" | "history" | "emoji" | "server";

// Emoji shows when the server takes custom emoji from this connection; Server only for admins.
const sections = (): [Section, string][] => [
  ["profile", "Profile"],
  ["notifications", "Notifications"],
  ["appearance", "Appearance"],
  ["history", "History"],
  ...(comms.emojiExt && comms.commands && comms.me
    ? [["emoji", "Emoji"] as [Section, string]]
    : []),
  ...(comms.hasRole("admin") && comms.commands ? [["server", "Server"] as [Section, string]] : []),
];

const EMOJI_KEY = /^:[A-Za-z0-9_+-]{1,62}:$/;

const BIO_MAX = 250;
const AVATAR_MAX = 64 << 10; // Apron takes data: avatars up to 64 KiB
const NOTIFY_KEY = "gsn-comms-notify";

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

const plain = (text: string) =>
  text.replace(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/g, (_, a, b) => b ?? a);

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// ---------- status ----------

export const STATUSES: [string, string][] = [
  ["online", "Online"],
  ["dnd", "Do not disturb"],
  ["invisible", "Invisible"],
  ["", "No status"],
];

// What the account card says, and the dot class beside it.
export function presence(): { label: string; dot: string } {
  if (comms.status === "connecting") return { label: "Connecting…", dot: "connecting" };
  if (comms.status !== "connected" || !comms.me) return { label: "Offline", dot: "offline" };
  const s = comms.me.status;
  const label = STATUSES.find(([v]) => v === s)?.[1] ?? "Online";
  return { label, dot: s === "online" ? "connected" : s === "dnd" ? "dnd" : "away" };
}

// An avatar: the user's image, else their initial on a hue of their own.
export function avatarHtml(user: { id: string; name: string; avatar?: string }, cls = "") {
  const style = `--cm-h:${hash(user.id || user.name) % 360}`;
  return user.avatar
    ? `<span class="gsn-cm-av ${cls}" style="${style}" aria-hidden="true"><img src="${esc(user.avatar)}" alt="" referrerpolicy="no-referrer" /></span>`
    : `<span class="gsn-cm-av ${cls}" style="${style}" aria-hidden="true">${esc((user.name[0] ?? "?").toUpperCase())}</span>`;
}

// ---------- notifications ----------

interface NotifyPrefs {
  on: boolean;
  mentions: boolean;
  replies: boolean;
  private: boolean;
  joined: boolean;
  pausedUntil: number; // ms; 0 when not paused
}

const NOTIFY_DEFAULTS: NotifyPrefs = {
  on: false,
  mentions: true,
  replies: true,
  private: true,
  joined: false,
  pausedUntil: 0,
};

function notifyPrefs(): NotifyPrefs {
  try {
    return { ...NOTIFY_DEFAULTS, ...JSON.parse(localStorage.getItem(NOTIFY_KEY) ?? "{}") };
  } catch {
    return { ...NOTIFY_DEFAULTS };
  }
}

function saveNotifyPrefs(prefs: NotifyPrefs) {
  try {
    localStorage.setItem(NOTIFY_KEY, JSON.stringify(prefs));
  } catch {
    // Storage is unavailable: the choice lasts only for this visit.
  }
}

const canNotify = () => typeof Notification !== "undefined";

const commsPath = () => `${(document.body.dataset.basepath ?? "").replace(/\/$/, "")}/chat`;

function showNotification(title: string, body: string, tag?: string) {
  const n = new Notification(title, { body, tag });
  n.onclick = () => {
    window.focus();
    if (document.body.dataset.slug !== "chat") {
      const url = new URL(commsPath(), window.location.origin);
      if (window.spaNavigate) window.spaNavigate(url, false);
      else window.location.assign(url);
    }
    n.close();
  };
}

// Whether a message is one the reader asked to hear about.
function wanted(m: Message, prefs: NotifyPrefs): boolean {
  const me = comms.me;
  if (!me || m.from.id === me.id) return false;
  const room = comms.rooms.get(m.room);
  const top = room?.parent ? comms.rooms.get(room.parent) : room;
  if (prefs.joined && (room?.joined || top?.joined)) return true;
  if (prefs.private && (room?.private || top?.private)) return true;
  if (prefs.replies && m.replyTo && comms.findMessage(m.replyTo)?.from.id === me.id) return true;
  if (prefs.mentions) {
    const name = me.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(^|[^\\w])@?${name}(?![\\w])`, "i").test(m.text)) return true;
  }
  return false;
}

// One listener for the life of the page: the connection outlives navigations.
comms.onArrive((m) => {
  const prefs = notifyPrefs();
  if (!prefs.on || !canNotify() || Notification.permission !== "granted") return;
  if (prefs.pausedUntil > Date.now()) return;
  if (isMuted(m.room)) return;
  if (comms.me?.status === "dnd") return;
  // Already in view.
  if (!document.hidden && document.body.dataset.slug === "chat" && comms.activeRoom === m.room)
    return;
  if (!wanted(m, prefs)) return;
  const room = comms.rooms.get(m.room);
  const name = comms.users.get(m.from.id)?.name ?? m.from.name;
  showNotification(`${name}${room ? ` in ${room.title}` : ""}`, plain(m.text).slice(0, 200), m.id);
});

// ---------- appearance ----------

type Mode = "system" | "light" | "dark";

function currentMode(): Mode {
  try {
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Storage is unavailable or its value unreadable: keep the default.
  }
  return "system";
}

// The site's theme contract (graphsociety-theme.inline.ts): `saved-theme` on <html>, `theme`
// in localStorage, and a `themechange` event; no stored theme follows the system.
function setMode(mode: Mode) {
  const theme =
    mode === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : mode;
  try {
    if (mode === "system") localStorage.removeItem("theme");
    else localStorage.setItem("theme", mode);
  } catch {
    // Storage is unavailable: the choice lasts only for this visit.
  }
  document.documentElement.setAttribute("saved-theme", theme);
  document.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
}

// ---------- avatar images ----------

// A square crop of the picked image, small enough for a data: avatar.
async function avatarDataUrl(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    for (const [size, quality] of [
      [160, 0.86],
      [128, 0.8],
      [96, 0.72],
      [64, 0.65],
    ]) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext("2d")!;
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      ctx.drawImage(
        img,
        (img.naturalWidth - side) / 2,
        (img.naturalHeight - side) / 2,
        side,
        side,
        0,
        0,
        size,
        size,
      );
      let data = canvas.toDataURL("image/webp", quality);
      if (!data.startsWith("data:image/webp")) data = canvas.toDataURL("image/jpeg", quality);
      if (data.length <= AVATAR_MAX) return data;
    }
    throw new Error("That image is too large even when shrunk.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ---------- the modal ----------

let dialog: HTMLDialogElement | null = null;

export function closeSettings() {
  dialog?.close();
}

export function openSettings(section: Section = "profile") {
  if (!sections().some(([id]) => id === section)) section = "profile";
  if (dialog) {
    dialog.close();
  }
  const host = document.getElementById("gsn-app") ?? document.body;
  const dlg = document.createElement("dialog");
  dlg.className = "gsn-cm-settings";
  dlg.setAttribute("aria-labelledby", "gsn-cm-settings-title");
  dialog = dlg;

  const me = comms.me;
  // Profile edits wait for Save; status applies at once.
  const draft = { name: me?.name ?? "", bio: me?.bio ?? "", avatar: me?.avatar ?? "" };
  let note = "";
  let noteError = false;
  let busy = false;
  let current = section;
  // Server and Emoji drafts: the text typed, and the image picked.
  const srv = {
    title: comms.info?.title ?? "",
    description: comms.info?.description ?? "",
    avatar: null as File | null,
    preview: "", // an object URL of the picked avatar
  };
  const pickAvatar = (file: File | null) => {
    if (srv.preview) URL.revokeObjectURL(srv.preview);
    srv.avatar = file;
    srv.preview = file ? URL.createObjectURL(file) : "";
  };
  const emo = { name: "", file: null as File | null, filter: "" };

  const frame = () => {
    dlg.innerHTML = `
      <header>
        <h2 id="gsn-cm-settings-title">Preferences</h2>
        <button type="button" class="gsn-cm-settings-x" data-set="close" aria-label="Close">
          <svg class="gsn-cm-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </header>
      <div class="gsn-cm-settings-grid">
        <nav aria-label="Preferences">${sections()
          .map(
            ([id, label]) =>
              `<button type="button" data-set-section="${id}" aria-current="${id === current ? "page" : "false"}">${label}</button>`,
          )
          .join("")}</nav>
        <div class="gsn-cm-settings-body">${body()}</div>
      </div>`;
  };

  // Redraws keep the scroll position and the focused control (found again by its data-*).
  const draw = () => {
    const scroller = dlg.querySelector(".gsn-cm-settings-body");
    const top = scroller?.scrollTop ?? 0;
    const active = document.activeElement as HTMLElement | null;
    const focusSel =
      active && dlg.contains(active)
        ? (["setInput", "set", "setSection", "setCheck"] as const)
            .filter((k) => active.dataset[k])
            .map(
              (k) =>
                `[data-${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}="${active.dataset[k]}"]`,
            )[0]
        : undefined;
    frame();
    const next = dlg.querySelector(".gsn-cm-settings-body");
    if (next) next.scrollTop = top;
    const again = focusSel ? dlg.querySelector<HTMLElement>(focusSel) : null;
    (again ?? dlg).focus();
  };

  const row = (title: string, desc: string, control: string, extra = "") =>
    `<section class="gsn-cm-set-row"><div><h3>${title}</h3><p>${desc}</p>${extra}</div><div class="gsn-cm-set-ctl">${control}</div></section>`;

  const profile = () => {
    const live = comms.status === "connected" && comms.me;
    const you = comms.me;
    const host = (() => {
      try {
        return new URL(comms.server || savedConfig().url).host;
      } catch {
        return comms.server;
      }
    })();
    const changed =
      !!you &&
      (draft.name !== you.name ||
        draft.bio !== (you.bio ?? "") ||
        draft.avatar !== (you.avatar ?? ""));
    const status = you?.status ?? "online";
    const statusRow = row(
      "Status",
      "Others see you online, idle or offline as you come and go. Do not disturb also silences notifications here.",
      `<span class="gsn-cm-dot ${status === "online" ? "connected" : status === "dnd" ? "dnd" : "away"}"></span>
       <select data-set-input="status" aria-label="Status" ${live ? "" : "disabled"}>${STATUSES.map(
         ([v, label]) => `<option value="${v}" ${v === status ? "selected" : ""}>${label}</option>`,
       ).join("")}</select>`,
    );
    const preview = {
      id: you?.id ?? "",
      name: draft.name || you?.name || "?",
      avatar: draft.avatar || undefined,
    };
    const profileBlock = `
      <section class="gsn-cm-set-profile">
        <div class="gsn-cm-set-avatar">
          <label class="gsn-cm-set-upload" title="Upload an image">
            ${avatarHtml(preview, "huge")}
            <span>Upload</span>
            <input type="file" accept="image/*" data-set-input="avatar-file" ${live ? "" : "disabled"} />
          </label>
          ${draft.avatar ? `<button type="button" class="gsn-cm-set-link" data-set="avatar-remove">Remove</button>` : ""}
        </div>
        <div class="gsn-cm-set-fields">
          <label><span>Display name</span>
            <input type="text" maxlength="40" data-set-input="name" value="${esc(draft.name)}" ${live ? "" : "disabled"} /></label>
          ${you ? `<p class="gsn-cm-set-hint">User ID assigned by server: <code>@${esc(you.id)}</code></p>` : ""}
          <label><span>Bio <em class="${draft.bio.length > BIO_MAX ? "over" : ""}">${draft.bio.length}/${BIO_MAX}</em></span>
            <textarea rows="4" data-set-input="bio" ${live ? "" : "disabled"}>${esc(draft.bio)}</textarea></label>
          <div class="gsn-cm-set-actions">
            <button type="button" class="gsn-cm-set-btn primary" data-set="save" ${!live || !changed || busy || draft.bio.length > BIO_MAX ? "disabled" : ""}>${busy ? "Saving…" : "Save profile"}</button>
            ${changed ? `<button type="button" class="gsn-cm-set-btn" data-set="revert">Revert</button>` : ""}
            ${note ? `<p class="gsn-cm-set-note ${noteError ? "error" : ""}" role="status">${esc(note)}</p>` : ""}
          </div>
        </div>
      </section>`;
    const signIn = row(
      "Sign-in",
      !live
        ? "Not connected. Connect to an Apron server to sign in."
        : comms.signedInWith === "guest"
          ? `You're a guest on ${esc(host)}. Guests get a new user ID each time they connect; your display name is kept on this device.`
          : `Signed in to ${esc(host)} with a ${comms.signedInWith === "webauthn" ? "passkey" : "token"}. This device keeps a token to sign you back in.`,
      live
        ? `<button type="button" class="gsn-cm-set-btn" data-set="signin">${comms.signedInWith === "guest" ? "Sign in…" : "Switch…"}</button>${comms.signedInWith !== "guest" ? `<button type="button" class="gsn-cm-set-btn" data-set="signout">Sign out</button>` : ""}`
        : "",
    );
    const connection = `
      <section class="gsn-cm-set-row stack">
        <div><h3>Server</h3><p>The Apron server this workspace connects to.</p></div>
        <form class="gsn-cm-set-server" data-set-form="server">
          <input type="url" name="server" required placeholder="wss://chat.example.org/ws" value="${esc(comms.server || savedConfig().url)}" aria-label="Server URL" />
          <button type="submit" class="gsn-cm-set-btn">${comms.status === "connected" ? "Reconnect" : "Connect"}</button>
          ${comms.status !== "offline" ? `<button type="button" class="gsn-cm-set-btn" data-set="disconnect">Disconnect</button>` : ""}
        </form>
        ${comms.error && comms.status !== "connected" ? `<p class="gsn-cm-set-note error">${esc(comms.error)}</p>` : ""}
      </section>`;
    return statusRow + profileBlock + signIn + connection;
  };

  const notifications = () => {
    const prefs = notifyPrefs();
    if (!canNotify())
      return row("Notifications", "This browser does not support notifications.", "");
    const perm = Notification.permission;
    const paused = prefs.pausedUntil > Date.now();
    const state =
      perm === "denied"
        ? `<p class="gsn-cm-set-state error">Blocked in this browser's site settings.</p>`
        : prefs.on && perm === "granted"
          ? `<p class="gsn-cm-set-state ok">On while this site is open in a tab.</p>`
          : `<p class="gsn-cm-set-state">Off.</p>`;
    const toggle = `<button type="button" role="switch" class="gsn-cm-switch" data-set="notify-toggle" aria-checked="${prefs.on && perm === "granted"}" aria-label="Notifications" ${perm === "denied" ? "disabled" : ""}><span></span></button>`;
    const check = (key: keyof NotifyPrefs, label: string) =>
      `<label class="gsn-cm-set-check"><input type="checkbox" data-set-check="${key}" ${prefs[key] ? "checked" : ""} /><span>${label}</span></label>`;
    const until = paused
      ? new Date(prefs.pausedUntil).toLocaleString([], {
          weekday: "short",
          hour: "numeric",
          minute: "2-digit",
        })
      : "";
    return (
      row(
        "Notifications",
        "",
        toggle,
        `${state}${prefs.on && perm === "granted" ? `<button type="button" class="gsn-cm-set-link" data-set="notify-test">Send a test notification</button>` : ""}`,
      ) +
      row(
        "Pause notifications",
        paused
          ? `Paused until ${esc(until)}.`
          : "Silence notifications on this device for a while.",
        paused
          ? `<button type="button" class="gsn-cm-set-btn" data-set="notify-resume">Resume</button>`
          : `<select data-set-input="pause" aria-label="Pause notifications">
              <option value="">Pause…</option>
              <option value="60">For 1 hour</option>
              <option value="480">For 8 hours</option>
              <option value="tomorrow">Until tomorrow</option>
            </select>`,
      ) +
      `<section class="gsn-cm-set-row stack">
        <div><h3>Notify me about</h3></div>
        <div class="gsn-cm-set-checks">
          ${check("mentions", "Mentions of my name")}
          ${check("replies", "Replies to my messages")}
          ${check("private", "All messages in private rooms")}
          ${check("joined", "All messages in joined rooms")}
        </div>
        <p class="gsn-cm-set-hint">Messages in the room you're looking at don't notify.</p>
      </section>`
    );
  };

  const appearance = () => {
    const mode = currentMode();
    return row(
      "Mode",
      "System follows your operating system's light or dark preference.",
      `<select data-set-input="mode" aria-label="Mode">${(
        [
          ["system", "System"],
          ["light", "Light"],
          ["dark", "Dark"],
        ] as const
      )
        .map(([v, l]) => `<option value="${v}" ${v === mode ? "selected" : ""}>${l}</option>`)
        .join("")}</select>`,
    );
  };

  const history = () => {
    const loaded = [...comms.messages.values()].reduce((n, list) => n + list.length, 0);
    return (
      row(
        "Export chats",
        `Saves what this page has loaded (${loaded} message${loaded === 1 ? "" : "s"}) as a .jsonl file.`,
        `<button type="button" class="gsn-cm-set-btn" data-set="export" ${loaded ? "" : "disabled"}>Export</button>`,
        `<label class="gsn-cm-set-check plain"><input type="checkbox" data-set-input="export-private" /><span>Include private rooms</span></label>`,
      ) +
      row(
        "Forget this device",
        "Clears the saved server and display name, and notification settings.",
        `<button type="button" class="gsn-cm-set-btn" data-set="forget">Forget</button>`,
      )
    );
  };

  // ---------- admin: the server's profile ----------

  const server = () => {
    const live = comms.status === "connected" && comms.hasRole("admin");
    const info = comms.info;
    const preview = srv.preview || info?.avatar || "";
    const titleChanged = srv.title.trim() !== (info?.title ?? "");
    const descChanged = srv.description.trim() !== (info?.description ?? "").trim();
    return `
      <p class="gsn-cm-set-hint">As an admin you set how this server presents itself to every client. Clearing a value falls back to the one aprond was started with.</p>
      <section class="gsn-cm-set-profile">
        <div class="gsn-cm-set-avatar">
          <label class="gsn-cm-set-upload" title="Upload an image (at least 256 pixels square)">
            <span class="gsn-cm-av huge" style="--cm-h:210" aria-hidden="true">${
              /^(https?:|data:image\/|blob:)/.test(preview)
                ? `<img src="${esc(preview)}" alt="" referrerpolicy="no-referrer" />`
                : esc(((info?.title || "?").trim()[0] ?? "?").toUpperCase())
            }</span>
            <span>Upload</span>
            <input type="file" accept="image/*" data-set-input="server-avatar" ${live ? "" : "disabled"} />
          </label>
          ${
            srv.avatar
              ? `<button type="button" class="gsn-cm-set-link" data-set="server-avatar-save" ${busy ? "disabled" : ""}>Use this image</button>
                 <button type="button" class="gsn-cm-set-link" data-set="server-avatar-revert">Cancel</button>`
              : info?.avatar
                ? `<button type="button" class="gsn-cm-set-link" data-set="server-avatar-clear" ${busy || !live ? "disabled" : ""}>Remove</button>`
                : ""
          }
        </div>
        <div class="gsn-cm-set-fields">
          <label><span>Title</span>
            <input type="text" maxlength="64" data-set-input="server-title" value="${esc(srv.title)}" ${live ? "" : "disabled"} /></label>
          <label><span>Description <em>Markdown</em></span>
            <textarea rows="5" maxlength="500" data-set-input="server-description" ${live ? "" : "disabled"}>${esc(srv.description)}</textarea></label>
          <div class="gsn-cm-set-actions">
            <button type="button" class="gsn-cm-set-btn primary" data-set="server-save" ${!live || busy || (!titleChanged && !descChanged) ? "disabled" : ""}>${busy ? "Saving…" : "Save server"}</button>
            ${titleChanged || descChanged ? `<button type="button" class="gsn-cm-set-btn" data-set="server-revert">Revert</button>` : ""}
            ${note ? `<p class="gsn-cm-set-note ${noteError ? "error" : ""}" role="status">${esc(note)}</p>` : ""}
          </div>
        </div>
      </section>`;
  };

  // ---------- custom emoji ----------

  const emoji = () => {
    const live = comms.status === "connected" && !!comms.me;
    const admin = comms.hasRole("admin");
    const key = emo.name ? `:${emo.name.replace(/^:|:$/g, "")}:` : "";
    const taken = !!key && comms.emoji.has(key);
    const valid = EMOJI_KEY.test(key);
    const q = emo.filter.trim().toLowerCase();
    const all = [...comms.emoji.entries()].sort(([a], [b]) => a.localeCompare(b));
    const list = q ? all.filter(([k]) => k.includes(q)) : all;
    const add = `
      <section class="gsn-cm-set-row stack">
        <div><h3>${taken ? "Replace an emoji" : "Add an emoji"}</h3>
          <p>${admin ? "As an admin you can replace or remove any custom emoji." : "You can replace emoji you added. Only admins remove them."}</p></div>
        <form class="gsn-cm-set-emoji-add" data-set-form="emoji">
          <label class="gsn-cm-set-btn gsn-cm-set-file">${emo.file ? esc(emo.file.name) : "Choose image…"}
            <input type="file" accept="image/*" data-set-input="emoji-file" ${live ? "" : "disabled"} /></label>
          <input type="text" name="emoji-name" data-set-input="emoji-name" placeholder=":name:" spellcheck="false" autocomplete="off" maxlength="64" value="${esc(emo.name)}" aria-label="Emoji name" ${live ? "" : "disabled"} />
          <button type="submit" class="gsn-cm-set-btn primary" ${!live || busy || !emo.file || !valid ? "disabled" : ""}>${busy ? "Uploading…" : taken ? "Replace" : "Add"}</button>
        </form>
        ${key && !valid ? `<p class="gsn-cm-set-hint">A name is letters, digits, _, + and -, at most 62 characters.</p>` : ""}
        ${note ? `<p class="gsn-cm-set-note ${noteError ? "error" : ""}" role="status">${esc(note)}</p>` : ""}
      </section>`;
    const grid = all.length
      ? `<section class="gsn-cm-set-row stack">
          <div><h3>On this server <span class="gsn-cm-sub">/ ${all.length}</span></h3></div>
          ${all.length > 12 ? `<input type="search" class="gsn-cm-set-emoji-filter" data-set-input="emoji-filter" placeholder="Filter…" value="${esc(emo.filter)}" aria-label="Filter emoji" />` : ""}
          <ul class="gsn-cm-set-emoji">${list
            .map(
              ([k, e]) => `<li>
                <img src="${esc(e.url)}" alt="${esc(e.alt ?? k)}" loading="lazy" referrerpolicy="no-referrer" />
                <code>${esc(k)}</code>
                <button type="button" class="gsn-cm-set-link" data-set="emoji-replace" data-key="${esc(k)}" ${live ? "" : "disabled"}>Replace</button>
                ${admin ? `<button type="button" class="gsn-cm-set-link danger" data-set="emoji-remove" data-key="${esc(k)}" ${live && !busy ? "" : "disabled"}>Remove</button>` : ""}
              </li>`,
            )
            .join("")}</ul>
          ${q && !list.length ? `<p class="gsn-cm-set-hint">No emoji match.</p>` : ""}
        </section>`
      : `<p class="gsn-cm-set-hint">No custom emoji yet.</p>`;
    return add + grid;
  };

  const body = () =>
    current === "profile"
      ? profile()
      : current === "notifications"
        ? notifications()
        : current === "appearance"
          ? appearance()
          : current === "emoji"
            ? emoji()
            : current === "server"
              ? server()
              : history();

  // Runs one admin or emoji command, saying how it went.
  const run = async (task: () => Promise<unknown>, done: string) => {
    busy = true;
    note = "";
    draw();
    try {
      await task();
      busy = false;
      say(done);
    } catch (err) {
      busy = false;
      say((err as Error).message || "The server refused that.", true);
    }
  };

  const say = (text: string, error = false) => {
    note = text;
    noteError = error;
    draw();
  };

  const exportChats = () => {
    const withPrivate = dlg.querySelector<HTMLInputElement>(
      '[data-set-input="export-private"]',
    )?.checked;
    const lines: string[] = [];
    for (const [roomId, list] of comms.messages) {
      const room = comms.rooms.get(roomId);
      const top = room?.parent ? comms.rooms.get(room.parent) : room;
      if (!withPrivate && (room?.private || top?.private)) continue;
      for (const m of list) {
        lines.push(
          JSON.stringify({
            room_id: roomId,
            room: room?.title ?? "",
            parent_room_id: room?.parent ?? null,
            message_id: m.id,
            at: new Date(m.at).toISOString(),
            from: { user_id: m.from.id, name: comms.users.get(m.from.id)?.name ?? m.from.name },
            text: m.text,
            reply_to: m.replyTo ?? null,
            reactions: Object.fromEntries(m.reactions),
          }),
        );
      }
    }
    const blob = new Blob([lines.join("\n") + "\n"], { type: "application/jsonl" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `graphsociety-comms-${new Date().toISOString().slice(0, 10)}.jsonl`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  dlg.tabIndex = -1;
  dlg.addEventListener("click", async (e) => {
    // A click on the backdrop lands on the dialog itself.
    if (e.target === dlg) return dlg.close();
    const t = (e.target as Element).closest<HTMLElement>("[data-set], [data-set-section]");
    if (!t || (t as HTMLButtonElement).disabled) return;
    if (t.dataset.setSection) {
      current = t.dataset.setSection as Section;
      note = "";
      frame();
      return;
    }
    const you = comms.me;
    switch (t.dataset.set) {
      case "close":
        return dlg.close();
      case "avatar-remove":
        draft.avatar = "";
        return draw();
      case "revert":
        draft.name = you?.name ?? "";
        draft.bio = you?.bio ?? "";
        draft.avatar = you?.avatar ?? "";
        note = "";
        return draw();
      case "save": {
        if (!you) return;
        const change: Record<string, string> = {};
        if (draft.name.trim() !== you.name) change.name = draft.name.trim();
        if (draft.bio !== (you.bio ?? "")) change.bio = draft.bio;
        if (draft.avatar !== (you.avatar ?? "")) change.avatar = draft.avatar;
        busy = true;
        draw();
        try {
          await comms.updateProfile(change);
          busy = false;
          const now = comms.me;
          draft.name = now?.name ?? draft.name;
          draft.bio = now?.bio ?? "";
          draft.avatar = now?.avatar ?? "";
          say("Saved.");
        } catch (err) {
          busy = false;
          say((err as Error).message || "The server refused that.", true);
        }
        return;
      }
      case "disconnect":
        comms.disconnect(false);
        return draw();
      case "signin":
        dlg.close();
        openSignIn();
        return;
      case "signout":
        comms.signInGuest(comms.me?.name ?? savedConfig().name);
        return draw();
      case "notify-toggle": {
        const prefs = notifyPrefs();
        if (prefs.on && Notification.permission === "granted") prefs.on = false;
        else {
          const perm =
            Notification.permission === "default"
              ? await Notification.requestPermission()
              : Notification.permission;
          prefs.on = perm === "granted";
        }
        saveNotifyPrefs(prefs);
        return draw();
      }
      case "notify-test":
        showNotification("Graph Society", "Notifications are on.");
        return;
      case "notify-resume": {
        const prefs = notifyPrefs();
        prefs.pausedUntil = 0;
        saveNotifyPrefs(prefs);
        return draw();
      }
      case "server-save": {
        const info = comms.info;
        const title = srv.title.trim();
        const description = srv.description.trim();
        return run(async () => {
          if (title !== (info?.title ?? "")) await comms.setServerText("title", title);
          if (description !== (info?.description ?? "").trim())
            await comms.setServerText("description", description);
          srv.title = comms.info?.title ?? title;
          srv.description = comms.info?.description ?? description;
        }, "Saved. Every client now shows the change.");
      }
      case "server-revert":
        srv.title = comms.info?.title ?? "";
        srv.description = comms.info?.description ?? "";
        note = "";
        return draw();
      case "server-avatar-save": {
        const file = srv.avatar;
        if (!file) return;
        return run(async () => {
          await comms.setServerAvatar(file);
          pickAvatar(null);
        }, "Avatar uploaded.");
      }
      case "server-avatar-revert":
        pickAvatar(null);
        return draw();
      case "server-avatar-clear":
        return run(() => comms.setServerAvatar(), "Avatar removed.");
      case "emoji-replace":
        emo.name = t.dataset.key ?? "";
        note = "";
        draw();
        dlg.querySelector<HTMLInputElement>('[data-set-input="emoji-file"]')?.click();
        return;
      case "emoji-remove": {
        const key = t.dataset.key ?? "";
        if (
          !key ||
          !window.confirm(
            `Remove ${key} from this server? Messages that use it will show the text instead.`,
          )
        )
          return;
        return run(() => comms.removeEmoji(key), `Removed ${key}.`);
      }
      case "export":
        return exportChats();
      case "forget":
        try {
          localStorage.removeItem("gsn-apron");
          localStorage.removeItem(RECENT_KEY);
          localStorage.removeItem(NOTIFY_KEY);
        } catch {
          // Storage is unavailable: nothing to forget.
        }
        return say("Forgotten on this device.");
    }
  });

  dlg.addEventListener("input", (e) => {
    const t = e.target as HTMLInputElement;
    const key = t.dataset.setInput;
    if (key === "name") draft.name = t.value;
    else if (key === "bio") {
      draft.bio = t.value;
      // Only the counter and Save change; a redraw would lose the caret.
      const count = dlg.querySelector(".gsn-cm-set-fields em");
      if (count) {
        count.textContent = `${draft.bio.length}/${BIO_MAX}`;
        count.classList.toggle("over", draft.bio.length > BIO_MAX);
      }
    }
    if (key === "server-title" || key === "server-description") {
      if (key === "server-title") srv.title = t.value;
      else srv.description = t.value;
      const info = comms.info;
      const changed =
        srv.title.trim() !== (info?.title ?? "") ||
        srv.description.trim() !== (info?.description ?? "").trim();
      const save = dlg.querySelector<HTMLButtonElement>('[data-set="server-save"]');
      if (save) save.disabled = !changed || busy;
      return;
    }
    if (key === "emoji-name" || key === "emoji-filter") {
      if (key === "emoji-name") emo.name = t.value.trim();
      else emo.filter = t.value;
      // Redrawn for the button and the list; the caret goes back where it was.
      const at = t.selectionStart ?? t.value.length;
      draw();
      dlg.querySelector<HTMLInputElement>(`[data-set-input="${key}"]`)?.setSelectionRange(at, at);
      return;
    }
    if (key === "name" || key === "bio") {
      const you = comms.me;
      const save = dlg.querySelector<HTMLButtonElement>('[data-set="save"]');
      const changed =
        !!you &&
        (draft.name !== you.name ||
          draft.bio !== (you.bio ?? "") ||
          draft.avatar !== (you.avatar ?? ""));
      if (save) save.disabled = !changed || busy || draft.bio.length > BIO_MAX;
    }
  });

  dlg.addEventListener("change", async (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement;
    const key = t.dataset.setInput;
    const check = (t as HTMLInputElement).dataset.setCheck as keyof NotifyPrefs | undefined;
    if (check) {
      const prefs = notifyPrefs();
      (prefs as unknown as Record<string, boolean>)[check] = (t as HTMLInputElement).checked;
      saveNotifyPrefs(prefs);
    } else if (key === "status") {
      try {
        await comms.updateProfile({ status: t.value });
        draw();
      } catch (err) {
        say((err as Error).message, true);
      }
    } else if (key === "avatar-file") {
      const file = (t as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        draft.avatar = await avatarDataUrl(file);
        note = "";
        draw();
      } catch (err) {
        say((err as Error).message || "Could not read that image.", true);
      }
    } else if (key === "server-avatar") {
      pickAvatar((t as HTMLInputElement).files?.[0] ?? null);
      note = "";
      draw();
    } else if (key === "emoji-file") {
      const file = (t as HTMLInputElement).files?.[0] ?? null;
      emo.file = file;
      // A new emoji is named after its file unless a name was typed (or picked by Replace).
      if (file && !emo.name)
        emo.name = `:${file.name
          .replace(/\.[^.]+$/, "")
          .toLowerCase()
          .replace(/[^a-z0-9_+-]+/g, "_")
          .slice(0, 62)}:`;
      note = "";
      draw();
    } else if (key === "mode") {
      setMode(t.value as Mode);
    } else if (key === "pause") {
      const prefs = notifyPrefs();
      if (t.value === "tomorrow") {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        d.setHours(8, 0, 0, 0);
        prefs.pausedUntil = d.getTime();
      } else if (t.value) prefs.pausedUntil = Date.now() + Number(t.value) * 60_000;
      saveNotifyPrefs(prefs);
      draw();
    }
  });

  dlg.addEventListener("submit", (e) => {
    if ((e.target as HTMLElement).closest('[data-set-form="emoji"]')) {
      e.preventDefault();
      const key = `:${emo.name.replace(/^:|:$/g, "")}:`;
      const file = emo.file;
      if (!file || !EMOJI_KEY.test(key)) return;
      const replacing = comms.emoji.has(key);
      void run(
        async () => {
          await comms.addEmoji(key, file);
          emo.name = "";
          emo.file = null;
        },
        `${replacing ? "Replaced" : "Added"} ${key}. It shows once the server publishes its catalog.`,
      );
      return;
    }
    const form = (e.target as HTMLElement).closest<HTMLFormElement>('[data-set-form="server"]');
    if (!form) return;
    e.preventDefault();
    const url = (form.elements.namedItem("server") as HTMLInputElement).value.trim();
    if (!url) return;
    // The same server keeps its sign-in token; another starts as a guest.
    const saved = savedConfig();
    comms.connect({
      url,
      name: comms.me?.name ?? saved.name,
      ...(saved.url === url && saved.token ? { token: saved.token } : {}),
    });
    draw();
  });

  // Escape closes the modal only, not the workspace behind it (graphsociety.inline.ts).
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "Escape") e.stopPropagation();
  });

  // The connection may change while it is open (status, a reconnect); text being typed stays.
  const unsubscribe = comms.subscribe(() => {
    if (!dlg.open) return;
    const typing =
      dlg.contains(document.activeElement) &&
      /^(INPUT|TEXTAREA)$/.test(document.activeElement!.tagName);
    if (!typing && !busy) draw();
  });

  dlg.addEventListener("close", () => {
    pickAvatar(null);
    unsubscribe();
    dlg.remove();
    if (dialog === dlg) dialog = null;
  });

  frame();
  host.append(dlg);
  dlg.showModal();
  dlg.querySelector<HTMLElement>(`[data-set-section="${current}"]`)?.focus();
}
