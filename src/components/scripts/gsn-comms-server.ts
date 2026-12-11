/* eslint-disable no-restricted-syntax -- the mount returns its own teardown, which the caller runs */
// The server switcher in the Chat sidebar header shows the current address.
// It opens a card about the server (status, description,
// who I am there, its address and protocol version) with ways to disconnect or connect to
// another. Connecting opens a dialog with an address field and the servers this device has
// used, which can be starred to keep them at the top or forgotten. Each recent server keeps
// its own sign-in token (gsn-comms-store.ts), so switching back signs in as the same account.

import { comms, forgetRecent, recentServers, savedConfig, updateRecent } from "./gsn-comms-store";
import { blockHtml } from "./gsn-comms-markdown";
import { openSettings } from "./gsn-comms-settings";
import { openSignIn } from "./gsn-comms-signin";

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

const svg = (d: string) =>
  `<svg class="gsn-cm-i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  chevron: svg('<path d="M6 9l6 6 6-6"/>'),
  copy: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  star: svg('<path d="M12 3.8l2.5 5.1 5.6.8-4.1 4 1 5.6-5-2.7-5 2.7 1-5.6-4.1-4 5.6-.8z"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
};

const hostOf = (url: string) => {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
};

// A server's avatar, else its initial.
const serverAv = (title: string, avatar: string, cls = "") =>
  `<span class="gsn-cm-srv-av ${cls}" aria-hidden="true">${
    /^(https?:|data:image\/)/.test(avatar)
      ? `<img src="${esc(avatar)}" alt="" referrerpolicy="no-referrer" />`
      : esc((title.trim()[0] ?? "?").toUpperCase())
  }</span>`;

const link = ({ url, wiki, alias }: { url?: string; wiki?: string; alias?: string }) =>
  url
    ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(alias ?? url)}</a>`
    : esc(alias ?? wiki ?? "");

const current = () => comms.server || savedConfig().url;
const titleOf = () => comms.info?.title || hostOf(current());

const status = () =>
  comms.status === "connected"
    ? { label: "Connected", dot: "connected" }
    : comms.status === "connecting"
      ? { label: "Connecting…", dot: "connecting" }
      : { label: "Offline", dot: "offline" };

// ---------- the button and its card ----------

export function mountServer(host: HTMLElement): () => void {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "gsn-cm-srv";
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-expanded", "false");
  host.replaceChildren(button);

  let pop: HTMLElement | null = null;
  let leaving: HTMLElement | null = null; // a closed card on its way out
  let copied = 0;
  let lastButton = "";
  let lastPop = "";

  const drawButton = () => {
    const address = hostOf(current());
    const { label, dot } = status();
    const html = `
      <span class="gsn-cm-srv-text">
        <span class="gsn-cm-srv-name">Graph Society</span>
        <span class="gsn-cm-srv-host">
          <span class="gsn-cm-dot ${dot}" aria-hidden="true"></span>
          <span class="gsn-cm-srv-host-name">${esc(address)}</span>
        </span>
      </span>
      ${I.chevron}`;
    button.setAttribute("aria-label", `Graph Society server menu, ${address}, ${label}`);
    if (html === lastButton) return;
    lastButton = html;
    button.innerHTML = html;
  };

  const popHtml = () => {
    const info = comms.info;
    const { label, dot } = status();
    const me = comms.me;
    const live = comms.status === "connected" && me;
    return `
      <div class="gsn-cm-srv-head">
        ${serverAv(titleOf(), info?.avatar ?? "", "big")}
        <div>
          <h3 id="gsn-cm-srv-title">${esc(titleOf())}</h3>
          <p class="gsn-cm-srv-status"><span class="gsn-cm-dot ${dot}"></span>${label}<span aria-hidden="true">·</span>${esc(hostOf(current()))}</p>
        </div>
      </div>
      ${info?.description && comms.status !== "offline" ? `<div class="gsn-cm-srv-desc">${blockHtml(info.description, link)}</div>` : ""}
      ${
        live
          ? `<p class="gsn-cm-srv-who">${comms.signedInWith === "guest" ? "A guest as" : "Signed in as"} <b>${esc(me.name)}</b><span aria-hidden="true">·</span><button type="button" data-srv="profile">Edit profile</button>${
              comms.signedInWith === "guest"
                ? `<span aria-hidden="true">·</span><button type="button" data-srv="signin">Sign in</button>`
                : ""
            }${
              comms.hasRole("admin") && comms.commands
                ? `<span aria-hidden="true">·</span><button type="button" data-srv="server-settings">Server settings</button>`
                : ""
            }</p>`
          : ""
      }
      ${comms.error && comms.status !== "connected" ? `<p class="gsn-cm-set-note error">${esc(comms.error)}</p>` : ""}
      <div class="gsn-cm-srv-addr">
        <span>Address</span>
        <code>${esc(current())}</code>
        <button type="button" data-srv="copy" aria-label="${copied ? "Copied" : "Copy address"}" title="${copied ? "Copied" : "Copy address"}">${copied ? I.check : I.copy}</button>
      </div>
      ${info?.apron && comms.status !== "offline" ? `<p class="gsn-cm-srv-ver">Apron ${info.apron}</p>` : ""}
      <div class="gsn-cm-srv-foot">
        <button type="button" class="gsn-cm-set-btn" data-srv="connect">Connect to another server…</button>
        ${
          comms.status === "offline"
            ? `<button type="button" class="gsn-cm-srv-act" data-srv="reconnect">Reconnect</button>`
            : `<button type="button" class="gsn-cm-srv-act danger" data-srv="disconnect">Disconnect</button>`
        }
      </div>`;
  };

  const drawPop = () => {
    if (!pop) return;
    const html = popHtml();
    if (html !== lastPop) {
      lastPop = html;
      pop.innerHTML = html;
    }
    place();
  };

  // Under the button, kept on screen; the side panel clips overflow, so it lives on #gsn-app.
  const place = () => {
    if (!pop) return;
    const r = button.getBoundingClientRect();
    const width = Math.min(340, window.innerWidth - 16);
    pop.style.width = `${width}px`;
    pop.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - width - 8))}px`;
    pop.style.top = `${r.bottom + 6}px`;
  };

  const openPop = () => {
    if (pop) return;
    leaving?.remove();
    const card = (pop = document.createElement("div"));
    // Unfolds once: later redraws of its contents do not play it again.
    pop.className = "gsn-cm-srv-pop opening";
    pop.addEventListener("animationend", (e) => {
      if (e.target === card.lastElementChild) card.classList.remove("opening");
    });
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-labelledby", "gsn-cm-srv-title");
    pop.tabIndex = -1;
    pop.addEventListener("click", onPopClick);
    (document.getElementById("gsn-app") ?? document.body).append(pop);
    lastPop = "";
    drawPop();
    button.setAttribute("aria-expanded", "true");
    pop.focus({ preventScroll: true });
  };

  const closePop = (refocus = false) => {
    if (!pop) return;
    const card = pop;
    pop = null;
    // Folds away, out of reach meanwhile.
    card.classList.remove("opening");
    card.classList.add("closing");
    card.inert = true;
    card.querySelector("#gsn-cm-srv-title")?.removeAttribute("id");
    leaving = card;
    const gone = () => {
      card.remove();
      if (leaving === card) leaving = null;
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) gone();
    else {
      card.addEventListener("animationend", gone, { once: true });
      window.setTimeout(gone, 400);
    }
    clearTimeout(copied);
    copied = 0;
    button.setAttribute("aria-expanded", "false");
    if (refocus) button.focus();
  };

  const onPopClick = (e: MouseEvent) => {
    const t = (e.target as Element).closest<HTMLElement>("[data-srv]");
    switch (t?.dataset.srv) {
      case "copy":
        void navigator.clipboard?.writeText(current()).then(() => {
          clearTimeout(copied);
          copied = window.setTimeout(() => {
            copied = 0;
            drawPop();
          }, 1500);
          drawPop();
        });
        return;
      case "profile":
        closePop();
        return openSettings("profile");
      case "signin":
        closePop();
        return openSignIn();
      case "server-settings":
        closePop();
        return openSettings("server");
      case "connect":
        closePop();
        return openConnect();
      case "disconnect":
        comms.disconnect(false);
        return;
      case "reconnect":
        comms.switchServer(current());
        return;
    }
  };

  const onButton = () => (pop ? closePop() : openPop());
  button.addEventListener("click", onButton);

  // Outside the button and the card, a press closes it; so does Escape, before the workspace sees it.
  const onDown = (e: PointerEvent) => {
    const t = e.target as Node;
    if (pop && !pop.contains(t) && !button.contains(t)) closePop();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !pop) return;
    e.stopPropagation();
    closePop(true);
  };
  const onResize = () => place();
  document.addEventListener("pointerdown", onDown, true);
  document.addEventListener("keydown", onKey, true);
  window.addEventListener("resize", onResize);

  const unsubscribe = comms.subscribe(() => {
    drawButton();
    drawPop();
  });
  drawButton();

  return () => {
    closePop();
    leaving?.remove();
    unsubscribe();
    button.removeEventListener("click", onButton);
    document.removeEventListener("pointerdown", onDown, true);
    document.removeEventListener("keydown", onKey, true);
    window.removeEventListener("resize", onResize);
    host.replaceChildren();
  };
}

// ---------- connecting to another server ----------

// An address as typed: a bare host gets wss://, and http(s) becomes ws(s).
function wsUrl(raw: string): string {
  let v = raw.trim();
  if (!v) throw new Error("Enter a server address.");
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(v)) v = `wss://${v}`;
  const u = new URL(v);
  if (u.protocol === "https:") u.protocol = "wss:";
  else if (u.protocol === "http:") u.protocol = "ws:";
  if (u.protocol !== "wss:" && u.protocol !== "ws:")
    throw new Error("Use a wss:// (or ws://) address.");
  return u.href;
}

let connectDialog: HTMLDialogElement | null = null;

export function openConnect() {
  connectDialog?.close();
  const dlg = document.createElement("dialog");
  dlg.className = "gsn-cm-settings gsn-cm-modal gsn-cm-connect";
  dlg.setAttribute("aria-labelledby", "gsn-cm-connect-title");
  connectDialog = dlg;
  let draft = current();
  let error = "";

  const row = (r: ReturnType<typeof recentServers>[number]) => {
    const here = r.url === comms.server && comms.status === "connected";
    const title = r.title || hostOf(r.url);
    return `<li>
      <button type="button" class="gsn-cm-cn-pick" data-cn-pick="${esc(r.url)}" title="Connect to ${esc(title)}">
        ${serverAv(title, r.avatar)}
        <span><b>${esc(title)}${here ? `<em>Connected</em>` : ""}</b><code>${esc(r.url)}</code></span>
      </button>
      <button type="button" class="gsn-cm-cn-star" data-cn-star="${esc(r.url)}" aria-pressed="${r.starred}" aria-label="${r.starred ? "Unstar" : "Star"} ${esc(title)}" title="${r.starred ? "Starred" : "Star to keep at the top"}">${I.star}</button>
      <button type="button" class="gsn-cm-cn-x" data-cn-forget="${esc(r.url)}" aria-label="Forget ${esc(title)}" title="Forget">${I.close}</button>
    </li>`;
  };

  const draw = () => {
    const recent = recentServers();
    dlg.innerHTML = `
      <header>
        <h2 id="gsn-cm-connect-title">Connect to a server</h2>
        <button type="button" class="gsn-cm-settings-x" data-cn="close" aria-label="Close">${I.close}</button>
      </header>
      <form class="gsn-cm-settings-body" data-cn-form>
        <label class="gsn-cm-si-field"><span>Server</span>
          <input type="text" name="server" inputmode="url" autocomplete="url" spellcheck="false" required placeholder="wss://chat.example.org/" value="${esc(draft)}" /></label>
        ${error ? `<p class="gsn-cm-set-note error" role="alert">${esc(error)}</p>` : ""}
        <div class="gsn-cm-si-foot">
          <button type="button" class="gsn-cm-set-btn" data-cn="close">Cancel</button>
          <button type="submit" class="gsn-cm-set-btn primary">Continue</button>
        </div>
        ${recent.length ? `<h3 class="gsn-cm-cn-h">Recent</h3><ul class="gsn-cm-cn-recent">${recent.map(row).join("")}</ul>` : ""}
      </form>`;
  };

  const go = (url: string) => {
    dlg.close();
    if (url === comms.server && comms.status !== "offline") return;
    comms.switchServer(url);
  };

  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) return dlg.close();
    const t = (e.target as Element).closest<HTMLElement>(
      "[data-cn], [data-cn-pick], [data-cn-star], [data-cn-forget]",
    );
    if (!t) return;
    if (t.dataset.cn === "close") return dlg.close();
    if (t.dataset.cnPick) return go(t.dataset.cnPick);
    if (t.dataset.cnStar) {
      updateRecent(t.dataset.cnStar, { starred: t.getAttribute("aria-pressed") !== "true" });
      draw();
      dlg.querySelector<HTMLElement>(`[data-cn-star="${CSS.escape(t.dataset.cnStar)}"]`)?.focus();
      return;
    }
    if (t.dataset.cnForget) {
      forgetRecent(t.dataset.cnForget);
      draw();
      dlg.querySelector<HTMLInputElement>('input[name="server"]')?.focus();
    }
  });
  dlg.addEventListener("input", (e) => {
    const input = e.target as HTMLInputElement;
    if (input.name === "server") draft = input.value;
  });
  dlg.addEventListener("submit", (e) => {
    e.preventDefault();
    try {
      go(wsUrl(draft));
    } catch (err) {
      error = (err as Error).message || "That is not a server address.";
      draw();
      dlg.querySelector<HTMLInputElement>('input[name="server"]')?.focus();
    }
  });
  // Escape closes the dialog only, not the workspace behind it.
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "Escape") e.stopPropagation();
  });
  dlg.addEventListener("close", () => {
    if (connectDialog === dlg) connectDialog = null;
    dlg.remove();
  });

  draw();
  (document.getElementById("gsn-app") ?? document.body).append(dlg);
  dlg.showModal();
  const input = dlg.querySelector<HTMLInputElement>('input[name="server"]');
  input?.focus();
  input?.select();
}
