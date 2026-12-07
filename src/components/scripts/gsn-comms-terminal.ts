// `terminal` embeds (Apron capability embed:terminal, PROTOCOL.md §4.8.6): a program's
// output drawn as a terminal draws it, with xterm.js from jsDelivr, loaded the first time
// one is shown.
//
// While an embed has a `url` and no `output`, its output is live text (§4.8.5): `GET url`
// is decoded as it arrives and written to the screen; when it ends, the screen keeps what
// it shows until the snapshot with `output` arrives, which is then drawn afresh. Live text
// loads only from the chat server's origin.
//
// The screen is 80 columns by 40 rows and only reads: no input, no replies, no title,
// clipboard or link actions. Its font fits the 80 columns to the message's width, and rows
// below the last one written are hidden. Expand shows it full screen, live too, with
// scrollback; Copy copies what the screen shows as plain text.
//
// The feed is redrawn from strings but keeps rows whose markup did not change
// (gsn-comms.ts, keepFeedNodes), so a screen lives in its row's node: mountTerminals,
// after each redraw, gives every screen host without one its own, from the text kept here.

// The part of xterm.js's API used here (it loads from the CDN, so its package and types
// are not installed).
interface ITheme {
  background?: string;
  foreground?: string;
  cursor?: string;
  cursorAccent?: string;
  selectionBackground?: string;
  selectionForeground?: string;
}
interface IBufferCell {
  isBgDefault(): boolean;
}
interface IBufferLine {
  readonly isWrapped: boolean;
  readonly length: number;
  getCell(x: number): IBufferCell | undefined;
  translateToString(trimRight?: boolean): string;
}
interface IBuffer {
  readonly type: "normal" | "alternate";
  readonly baseY: number;
  readonly length: number;
  getLine(y: number): IBufferLine | undefined;
}
interface Terminal {
  readonly buffer: { readonly active: IBuffer };
  readonly textarea: HTMLTextAreaElement | undefined;
  options: { fontSize?: number };
  open(parent: HTMLElement): void;
  write(data: string): void;
  reset(): void;
  dispose(): void;
  onWriteParsed(listener: () => void): { dispose(): void };
}
type TerminalCtor = new (options: Record<string, unknown>) => Terminal;

const XTERM_JS = "https://cdn.jsdelivr.net/npm/@xterm/xterm@5.5.0/+esm";
const XTERM_CSS = "https://cdn.jsdelivr.net/npm/@xterm/xterm@5.5.0/css/xterm.css";

const COLS = 80;
const ROWS = 40;
// In a message: as large as fits, up to a size comfortable for a log.
const FONT_MAX = 13;
const FONT_MIN = 4;
// Full screen: never smaller than readable (a narrow screen scrolls sideways instead).
const VIEWER_FONT_MIN = 9;
const VIEWER_FONT_MAX = 22;
const VIEWER_SCROLLBACK = 5000;
// The text kept for redraws and the viewer; past it, the oldest part goes.
const KEEP = 2 * 1024 * 1024;

type Xterm = { Terminal: TerminalCtor };
let xtermReady: Promise<Xterm> | null = null;
const loadXterm = () => {
  if (!document.querySelector(`link[href="${XTERM_CSS}"]`)) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = XTERM_CSS;
    document.head.append(link);
  }
  return (xtermReady ??= (import(/* @vite-ignore */ XTERM_JS) as Promise<Xterm>).catch((e) => {
    xtermReady = null;
    throw e;
  }));
};

// What the feed knows of one terminal embed.
export interface TerminalEmbed {
  title: string;
  url?: string;
  output?: string;
}

type Status = "Waiting to stream…" | "Live" | "Ended" | "Finished" | "Unavailable";

interface State {
  key: string;
  source: string; // the output or url the text came from
  text: string;
  status: Status;
  abort?: AbortController;
  screens: Set<Terminal>; // the one in the message, and the viewer's while open
}

const states = new Map<string, State>();
// The screen in each message's host.
const inline = new WeakMap<HTMLElement, Terminal>();
// Each screen's last cut height, so a host drawn again starts at it rather than at nothing:
// a terminal that grew after its row was laid out would push the chat feed under the reader.
const heights = new Map<string, number>();
// Before a screen has been measured: its text's lines (at most a screen) at a typical row.
const ROW_GUESS = 15;
const guessHeight = (text: string) =>
  Math.max(1, Math.min(ROWS, text.replace(/\n+$/, "").split("\n").length)) * ROW_GUESS;

// The status an embed shows, from its own fields: what the markup is drawn with.
export function terminalStatus(e: TerminalEmbed, allowed: boolean): Status {
  if (typeof e.output === "string") return "Finished";
  if (!e.url) return "Waiting to stream…";
  return allowed ? "Live" : "Unavailable";
}

// Text kept past KEEP: the last part, from its first control character (as the server
// keeps a terminal's output, §4.8.6), so it starts on a sequence boundary.
const trimKept = (text: string) => {
  if (text.length <= KEEP) return text;
  const tail = text.slice(-KEEP);
  const at = tail.search(/[\x00-\x1f]/);
  return at > 0 ? tail.slice(at) : tail;
};

const write = (state: State, chunk: string) => {
  if (!chunk) return;
  state.text = trimKept(state.text + chunk);
  for (const t of state.screens) t.write(chunk);
};

const resetScreens = (state: State) => {
  state.text = "";
  for (const t of state.screens) t.reset();
};

const setStatus = (state: State, status: Status) => {
  state.status = status;
  for (const el of document.querySelectorAll<HTMLElement>(
    `[data-term-status="${CSS.escape(state.key)}"]`,
  )) {
    el.textContent = status;
    el.closest(".gsn-cm-term")?.classList.toggle("live", status === "Live");
  }
};

// Reads live text: each response replaces what was shown (§4.8.5, a reconnect).
async function follow(state: State, url: string) {
  const abort = new AbortController();
  state.abort = abort;
  try {
    const res = await fetch(url, { signal: abort.signal, cache: "no-store" });
    if (!res.ok || !res.body) throw new Error(String(res.status));
    resetScreens(state);
    setStatus(state, "Live");
    // As the server decodes it: UTF-8, a BOM kept as text, bad bytes as U+FFFD.
    const decoder = new TextDecoder("utf-8", { ignoreBOM: true });
    const reader = res.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      write(state, decoder.decode(value, { stream: true }));
    }
    write(state, decoder.decode());
  } catch {
    if (abort.signal.aborted) return;
  }
  // Ended or failed: keep what is shown until the snapshot with `output` comes.
  if (state.abort === abort) setStatus(state, "Ended");
}

// Brings an embed's state up to date with its fields.
function sync(key: string, e: TerminalEmbed, allowed: boolean): State {
  const source =
    typeof e.output === "string" ? `output:${e.output}` : e.url && allowed ? `url:${e.url}` : "";
  let state = states.get(key);
  if (state && state.source === source) return state;
  state?.abort?.abort();
  if (!state) {
    state = { key, source, text: "", status: terminalStatus(e, allowed), screens: new Set() };
    states.set(key, state);
  }
  state.source = source;
  state.abort = undefined;
  resetScreens(state);
  setStatus(state, terminalStatus(e, allowed));
  if (typeof e.output === "string") write(state, e.output);
  else if (e.url && allowed) void follow(state, e.url);
  return state;
}

// The page's colours, so a screen follows light and dark.
function theme(el: Element): ITheme {
  const style = getComputedStyle(el);
  const token = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
  const fg = token("--gsn-fg", "#e8e6e1");
  return {
    // Transparent: the host's background (--gsn-term-bg, a color-mix xterm can't parse) shows.
    background: "rgba(0, 0, 0, 0)",
    foreground: fg,
    // A program's cursor is where it would write next: nothing to show a reader.
    cursor: "rgba(0, 0, 0, 0)",
    cursorAccent: "rgba(0, 0, 0, 0)",
    selectionBackground: "rgba(128, 128, 128, 0.35)",
    selectionForeground: fg,
  };
}

const monoFont = (el: Element) =>
  getComputedStyle(el).getPropertyValue("--codeFont").trim() ||
  "ui-monospace, SFMono-Regular, Menlo, monospace";

// A face's advance per pixel of size, measured on the page.
function advance(host: HTMLElement, font: string) {
  const probe = document.createElement("span");
  probe.textContent = "W".repeat(40);
  probe.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font-family:${font};font-size:100px`;
  host.append(probe);
  const w = probe.getBoundingClientRect().width;
  probe.remove();
  return w > 0 ? w / 4000 : 0.6;
}

const fitSize = (width: number, ratio: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Math.floor((width / (COLS * ratio)) * 4) / 4));

// The rows to show: all 40 on the alternate screen or once it has scrolled, else down to
// the last row written (text or a coloured blank), at least one.
function shownRows(buffer: IBuffer) {
  if (buffer.type === "alternate" || buffer.baseY > 0) return ROWS;
  for (let y = ROWS - 1; y > 0; y--) {
    const line = buffer.getLine(y);
    if (!line) continue;
    if (line.translateToString(true).trim()) return y + 1;
    for (let x = 0; x < line.length; x++) if (!line.getCell(x)?.isBgDefault()) return y + 1;
  }
  return 1;
}

// What a screen shows, as plain text: wrapped lines joined, blanks at line ends and at
// the foot left out.
function bufferText(buffer: IBuffer) {
  const lines: string[] = [];
  for (let y = 0; y < buffer.length; y++) {
    const line = buffer.getLine(y);
    if (!line) continue;
    const text = buffer.getLine(y + 1)?.isWrapped
      ? line.translateToString(true)
      : line.translateToString(true).trimEnd();
    if (line.isWrapped && lines.length) lines[lines.length - 1] += text;
    else lines.push(text);
  }
  while (lines.length && !lines[lines.length - 1]) lines.pop();
  return lines.join("\n");
}

function makeScreen(xterm: Xterm, host: HTMLElement, fontSize: number, scrollback: number) {
  const term = new xterm.Terminal({
    cols: COLS,
    rows: ROWS,
    disableStdin: true,
    cursorBlink: false,
    cursorStyle: "block",
    cursorInactiveStyle: "none",
    // Output piped without a pseudo-terminal ends lines with a bare line feed.
    convertEol: true,
    scrollback,
    // OSC 8 links are shown, never opened.
    linkHandler: { activate: () => {}, allowNonHttpProtocols: false },
    allowTransparency: true,
    fontFamily: monoFont(host),
    fontSize,
    lineHeight: 1,
    theme: theme(host),
  });
  term.open(host);
  // Nothing typed or reported goes anywhere; titles and the bell are ignored.
  term.textarea?.setAttribute("tabindex", "-1");
  return term;
}

// Gives each screen host in `scope` without one its xterm, drawn from the kept text; drops
// the state of embeds no longer shown. `find` looks an embed up by its key.
export function mountTerminals(
  scope: HTMLElement,
  find: (key: string) => TerminalEmbed | undefined,
  allowed: (url: string) => boolean,
) {
  const hosts = [...scope.querySelectorAll<HTMLElement>("[data-term-key]")];
  const live = new Set<string>();
  for (const host of hosts) {
    const key = host.dataset.termKey!;
    const e = find(key);
    if (!e) continue;
    live.add(key);
    const state = sync(key, e, !!e.url && allowed(e.url));
    if (inline.has(host)) continue;
    host.style.height = `${heights.get(key) ?? guessHeight(state.text)}px`;
    inline.set(host, null as unknown as Terminal); // claimed while xterm loads
    void loadXterm()
      .then((xterm) => {
        if (!host.isConnected) return;
        const card = host.closest<HTMLElement>(".gsn-cm-term") ?? host;
        const ratio = advance(host, monoFont(host));
        const term = makeScreen(
          xterm,
          host,
          fitSize(card.clientWidth - 14, ratio, FONT_MIN, FONT_MAX),
          0,
        );
        inline.set(host, term);
        // Only the rows written show: the host is cut to them.
        let frame = 0;
        const clip = () => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => {
            const screen = host.querySelector<HTMLElement>(".xterm-screen");
            const row = screen ? screen.offsetHeight / ROWS : 0;
            if (!row) return;
            const h = Math.ceil(row * shownRows(term.buffer.active));
            heights.set(key, h);
            host.style.height = `${h}px`;
          });
        };
        term.onWriteParsed(clip);
        const resize = new ResizeObserver(() => {
          const size = fitSize(card.clientWidth - 14, ratio, FONT_MIN, FONT_MAX);
          if (term.options.fontSize !== size) term.options.fontSize = size;
          clip();
        });
        resize.observe(card);
        state.screens.add(term);
        term.write(state.text);
        clip();
        // Gone with its row: stop feeding it.
        const gone = new MutationObserver(() => {
          if (host.isConnected) return;
          gone.disconnect();
          resize.disconnect();
          states.get(key)?.screens.delete(term);
          term.dispose();
        });
        gone.observe(scope, { childList: true, subtree: true });
      })
      .catch(() => {
        inline.delete(host);
        host.textContent = "Could not load the terminal.";
        host.classList.add("failed");
      });
  }
  for (const [key, state] of states) {
    if (live.has(key)) continue;
    state.abort?.abort();
    states.delete(key);
  }
}

// Copies what an embed's screen shows; false when there is nothing to copy.
export async function copyTerminal(key: string, scope: ParentNode): Promise<boolean> {
  const host = scope.querySelector<HTMLElement>(`[data-term-key="${CSS.escape(key)}"]`);
  const term = host ? inline.get(host) : undefined;
  const text = term ? bufferText(term.buffer.active) : "";
  if (!text) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// Shows an embed's output full screen, with scrollback, live while its stream is.
export function expandTerminal(key: string, title: string, closeIcon: string) {
  const state = states.get(key);
  if (!state) return;
  const dlg = document.createElement("dialog");
  dlg.className = "gsn-cm-termview";
  dlg.setAttribute("aria-label", title || "Terminal");
  dlg.innerHTML = `<header><b></b><span data-term-status="${key.replace(/"/g, "&quot;")}"></span><button type="button" data-close aria-label="Close" title="Close (Esc)">${closeIcon}</button></header><div class="gsn-cm-termview-stage"><div class="gsn-cm-termview-screen"></div></div>`;
  dlg.querySelector("b")!.textContent = title || "Terminal";
  dlg.querySelector("[data-term-status]")!.textContent = state.status;
  (document.getElementById("gsn-app") ?? document.body).append(dlg);
  let term: Terminal | null = null;
  let resize: ResizeObserver | null = null;
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg || (e.target as Element).closest("[data-close]")) dlg.close();
  });
  dlg.addEventListener("close", () => {
    resize?.disconnect();
    if (term) {
      state.screens.delete(term);
      term.dispose();
    }
    dlg.remove();
  });
  dlg.showModal();
  const stage = dlg.querySelector<HTMLElement>(".gsn-cm-termview-stage")!;
  const host = dlg.querySelector<HTMLElement>(".gsn-cm-termview-screen")!;
  void loadXterm().then((xterm) => {
    if (!dlg.open) return;
    const ratio = advance(host, monoFont(host));
    const size = () => fitSize(stage.clientWidth - 24, ratio, VIEWER_FONT_MIN, VIEWER_FONT_MAX);
    term = makeScreen(xterm, host, size(), VIEWER_SCROLLBACK);
    state.screens.add(term);
    term.write(state.text);
    resize = new ResizeObserver(() => {
      if (term && term.options.fontSize !== size()) term.options.fontSize = size();
    });
    resize.observe(stage);
  });
}

// Stops every stream (Chat closed).
export function disposeTerminals() {
  for (const state of states.values()) state.abort?.abort();
  states.clear();
}
