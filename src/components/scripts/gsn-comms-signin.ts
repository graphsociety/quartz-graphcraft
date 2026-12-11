/* eslint-disable no-restricted-syntax -- listeners are on dialogs and elements removed on close */
// The sign-in dialog: which server this is (its title, address, description and welcome),
// then a way in among those it offers — a passkey (sign in, or create an account), a
// bearer token (such as one from /invite-device), or a guest — over the Apron `auth`
// schemes (PROTOCOL.md §3.2, §4.10). Styled like Preferences (gsn-comms-settings.ts).

import { comms, savedConfig, type SignInScheme } from "./gsn-comms-store";
import { blockHtml } from "./gsn-comms-markdown";
import { openSettings } from "./gsn-comms-settings";

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

const X = `<svg class="gsn-cm-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
const LABELS: Record<SignInScheme, string> = {
  webauthn: "Passkey",
  token: "Token",
  guest: "Guest",
};

let open: HTMLDialogElement | null = null;

export function openSignIn() {
  open?.close();
  const dlg = document.createElement("dialog");
  dlg.className = "gsn-cm-settings gsn-cm-modal gsn-cm-signin";
  dlg.setAttribute("aria-labelledby", "gsn-cm-signin-title");
  open = dlg;

  const offeredNow = () =>
    (["webauthn", "token", "guest"] as SignInScheme[]).filter(
      (s) => !!comms.info && (comms.info.auth.includes(s) || comms.info.signup.includes(s)),
    );
  // Passkeys are bound to the server's domain, and a server offers them only to pages it
  // allows (server.apron.chat lists webauthn for web.apron.chat, not for this site). The
  // tab stays, saying how to get in instead.
  const passkeyHere = () => offeredNow().includes("webauthn");
  const tabs = () => {
    const o = offeredNow();
    return o.length ? (o.includes("webauthn") ? o : (["webauthn", ...o] as SignInScheme[])) : o;
  };
  let scheme: SignInScheme = "webauthn";
  let action: "login" | "register" = "login";
  let busy = false;
  let error = "";
  // Sign-in found no passkey: the error offers to create an account instead.
  let offerSignup = false;
  const draft = { name: comms.me?.name ?? savedConfig().name, token: "" };

  const host = (() => {
    try {
      return new URL(comms.server || savedConfig().url).host;
    } catch {
      return comms.server;
    }
  })();
  const link = ({ url, wiki, alias }: { url?: string; wiki?: string; alias?: string }) =>
    url
      ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url)}</a>`
      : esc(alias ?? wiki ?? "");

  const primaryLabel = () =>
    busy
      ? "Working…"
      : scheme === "webauthn"
        ? action === "login"
          ? "Sign in with passkey"
          : "Create account"
        : scheme === "token"
          ? "Sign in with token"
          : "Continue as guest";

  const hint = () =>
    scheme === "webauthn"
      ? action === "login"
        ? `Each server has its own accounts: sign in with a passkey you saved for <code>${esc(host)}</code>.`
        : comms.signedInWith === "guest"
          ? "Saves a passkey for this account, so you keep this name and what you posted."
          : `Creates an account on <code>${esc(host)}</code> with a new passkey.`
      : scheme === "token"
        ? "Paste a login token from this server, such as one from <code>/invite-device</code> in another client. It stays on this device."
        : comms.canWrite
          ? "No token needed; the server picks a guest identity."
          : "No token needed, but guests only read here: sign in with a passkey to post.";

  const draw = () => {
    const info = comms.info;
    const offered = tabs();
    if (offered.length && !offered.includes(scheme)) scheme = offered[0];
    const blocked = scheme === "webauthn" && !passkeyHere();
    const title = info?.title || host;
    dlg.innerHTML = `
      <header>
        <h2 id="gsn-cm-signin-title">Sign in</h2>
        <button type="button" class="gsn-cm-settings-x" data-si="close" aria-label="Close">${X}</button>
      </header>
      <form class="gsn-cm-settings-body" data-si-form>
        <div class="gsn-cm-si-server">
          ${info?.avatar ? `<img src="${esc(info.avatar)}" alt="" />` : `<span class="gsn-cm-si-av">${esc(title.slice(0, 1).toUpperCase())}</span>`}
          <div><b>${esc(title)}</b><code>${esc(comms.server || savedConfig().url)}</code></div>
          <button type="button" class="gsn-cm-set-link" data-si="change">Change</button>
        </div>
        ${info?.description ? `<div class="gsn-cm-si-desc">${blockHtml(info.description, link)}</div>` : ""}
        ${info?.welcome ? `<div class="gsn-cm-si-welcome">${blockHtml(info.welcome, link)}</div>` : ""}
        ${
          !offered.length
            ? `<p class="gsn-cm-set-note error">${comms.status === "connected" ? "This server offers no sign-in this site supports." : "Not connected to the server yet."}</p>`
            : `<p class="gsn-cm-si-label">Sign in with</p>
        <div class="gsn-cm-si-tabs" role="tablist">${offered
          .map(
            (s) =>
              `<button type="button" role="tab" aria-selected="${s === scheme}" data-si-scheme="${s}"${s === "webauthn" && !passkeyHere() ? ' class="off" title="Not offered to this site"' : ""}>${LABELS[s]}</button>`,
          )
          .join("")}</div>
        ${
          blocked
            ? `<div class="gsn-cm-si-blocked">
            <p><b>${esc(host)} doesn’t offer passkeys to this site.</b> A passkey belongs to its server’s own domain, and this server only accepts passkey sign-in from its own web client.</p>
            <ol>
              <li>Sign in with your passkey in ${esc(title)}’s own web client.</li>
              <li>Send <code>/invite-device</code> there to get a login token.</li>
              <li>Paste it under <b>Token</b> here. This device keeps you signed in after that.</li>
            </ol>
          </div>`
            : scheme === "webauthn"
              ? `<div class="gsn-cm-si-cards">
            <button type="button" data-si-action="login" aria-pressed="${action === "login"}"><b>Sign in</b><small>I have a passkey</small></button>
            ${info?.signup.includes("webauthn") ? `<button type="button" data-si-action="register" aria-pressed="${action === "register"}"><b>Create account</b><small>${comms.signedInWith === "guest" ? "Keeps this name and history" : "I’m new here"}</small></button>` : ""}
          </div>
          ${action === "register" ? `<label class="gsn-cm-si-field"><span>Display name</span><input type="text" name="name" maxlength="64" autocomplete="nickname" value="${esc(draft.name)}" /></label>` : ""}`
              : scheme === "token"
                ? `<label class="gsn-cm-si-field"><span>Token</span><input type="password" name="token" autocomplete="off" spellcheck="false" required value="${esc(draft.token)}" /></label>`
                : `<label class="gsn-cm-si-field"><span>Display name <em>optional</em></span><input type="text" name="name" maxlength="64" autocomplete="nickname" value="${esc(draft.name)}" /></label>`
        }
        ${blocked ? "" : `<p class="gsn-cm-si-hint">${hint()}</p>`}
        ${
          error
            ? `<p class="gsn-cm-set-note error" role="alert">${esc(error)}${
                offerSignup && info?.signup.includes("webauthn") && action === "login"
                  ? ` <button type="button" class="gsn-cm-set-link" data-si-action="register">Create account</button>`
                  : ""
              }</p>`
            : ""
        }
        <div class="gsn-cm-si-foot">
          <button type="button" class="gsn-cm-set-btn" data-si="close">Cancel</button>
          ${
            blocked
              ? `<button type="button" class="gsn-cm-set-btn primary" data-si-scheme="token">Use a token</button>`
              : `<button type="submit" class="gsn-cm-set-btn primary" ${busy || comms.status !== "connected" ? "disabled" : ""}>${primaryLabel()}</button>`
          }
        </div>`
        }
      </form>`;
  };

  const run = async () => {
    busy = true;
    error = "";
    offerSignup = false;
    draw();
    try {
      if (scheme === "webauthn") await comms.signInPasskey(action, draft.name);
      else if (scheme === "token") await comms.signInToken(draft.token.trim());
      else comms.signInGuest(draft.name.trim());
      dlg.close();
    } catch (e) {
      busy = false;
      error = (e as Error).message || "That did not work.";
      offerSignup = (e as { code?: string }).code === "no-passkey";
      draw();
    }
  };

  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) return dlg.close();
    const t = (e.target as Element).closest<HTMLElement>(
      "[data-si], [data-si-scheme], [data-si-action]",
    );
    if (!t || busy) return;
    if (t.dataset.siScheme) {
      scheme = t.dataset.siScheme as SignInScheme;
      error = "";
      draw();
    } else if (t.dataset.siAction) {
      action = t.dataset.siAction as "login" | "register";
      error = "";
      draw();
      dlg.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
    } else if (t.dataset.si === "close") dlg.close();
    else if (t.dataset.si === "change") {
      dlg.close();
      openSettings("profile");
    }
  });
  dlg.addEventListener("input", (e) => {
    const input = e.target as HTMLInputElement;
    if (input.name === "name") draft.name = input.value;
    else if (input.name === "token") draft.token = input.value;
  });
  dlg.addEventListener("submit", (e) => {
    e.preventDefault();
    if (scheme === "webauthn" && !passkeyHere()) return;
    if (!busy) void run();
  });
  // Escape closes the dialog only, not the workspace behind it.
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "Escape") e.stopPropagation();
  });
  dlg.addEventListener("close", () => {
    if (open === dlg) open = null;
    unsubscribe();
    dlg.remove();
  });
  // The server's details may arrive (or change) while the dialog is open.
  const seen = () => JSON.stringify([comms.info, comms.status, comms.signedInWith]);
  let last = seen();
  const unsubscribe = comms.subscribe(() => {
    if (busy || seen() === last) return;
    last = seen();
    draw();
  });

  draw();
  (document.getElementById("gsn-app") ?? document.body).append(dlg);
  dlg.showModal();
  dlg.querySelector<HTMLElement>('[aria-selected="true"], [type="submit"]')?.focus();
}
