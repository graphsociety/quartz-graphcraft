// `terminal` embeds (Apron capability embed:terminal, PROTOCOL.md §4.8.6): a program's
// output drawn as a terminal draws it, with xterm.js (self-hosted, quartz/static/vendor), loaded
// the first time one is shown.
//
// While an embed has a `url` and no `output`, its output is live text (§4.8.5): `GET url`
// is decoded as it arrives and written to the screen; when it ends, the screen keeps what
// it shows until the snapshot with `output` arrives, which is then drawn afresh. Live text
// loads only from the chat server's origin.
//
// The screen is 40 rows and at least 80 columns (the size the program is told), and only
// reads: no input, no replies, no title, clipboard or link actions. Its font fits the 80
// columns to the message's width; where the message is wider than 80 columns at the
// largest font, the screen takes the columns that fit, so a line a program writes past
// the 80th (fastfetch does) shows whole, as in the wide terminal it was written in,
// rather than wrapped over the next row. Rows below the last one written are hidden, and
// a tall screen scrolls in a shorter box. Expand shows it full screen, live too, with
// scrollback; Copy copies what the screen shows as plain text.
//
// The feed is redrawn from strings but keeps rows whose markup did not change
// (gsn-comms.ts, keepFeedNodes), so a screen lives in its row's node: mountTerminals,
// after each redraw, gives every screen host without one its own, from the text kept here.

// The part of xterm.js's API used here (it loads from a vendored file, so its package and
// types are not installed).
interface ITheme {
  background?: string;
  foreground?: string;
  cursor?: string;
  cursorAccent?: string;
  selectionBackground?: string;
  selectionForeground?: string;
  black?: string;
  red?: string;
  green?: string;
  yellow?: string;
  blue?: string;
  magenta?: string;
  cyan?: string;
  white?: string;
  brightBlack?: string;
  brightRed?: string;
  brightGreen?: string;
  brightYellow?: string;
  brightBlue?: string;
  brightMagenta?: string;
  brightCyan?: string;
  brightWhite?: string;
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
  readonly cols: number;
  readonly buffer: { readonly active: IBuffer };
  readonly textarea: HTMLTextAreaElement | undefined;
  readonly element: HTMLElement | undefined;
  options: { fontSize?: number; theme?: ITheme };
  open(parent: HTMLElement): void;
  resize(cols: number, rows: number): void;
  write(data: string, callback?: () => void): void;
  reset(): void;
  dispose(): void;
  onWriteParsed(listener: () => void): { dispose(): void };
}
type TerminalCtor = new (options: Record<string, unknown>) => Terminal;

// Self-hosted (quartz/static/vendor): jsDelivr's ES module build of the release, and its sheet.
const XTERM_JS = "/static/vendor/xterm-5.5.0/xterm.mjs";
const XTERM_CSS = "/static/vendor/xterm-5.5.0/xterm.css";

// The columns the program is told (stty cols 80, §4.8.6): the fewest a screen has.
const COLS = 80;
const ROWS = 40;
// In a message: as large as fits, up to a size comfortable for a log.
const FONT_MAX = 12;
const FONT_MIN = 4;
// Full screen: the message's font size, so expanding shows more, not bigger; but never
// smaller than readable (a narrow screen scrolls sideways instead).
const VIEWER_FONT_MIN = 9;
const VIEWER_SCROLLBACK = 5000;
// The text kept for redraws and the viewer; past it, the oldest part goes.
const KEEP = 2 * 1024 * 1024;

type Xterm = { Terminal: TerminalCtor };
let xtermReady: Promise<Xterm> | null = null;
// xterm's stylesheet, applied: a screen opened before it draws unstyled for a moment (its
// measuring elements showing, the rows laid out wrong), then jumps when it arrives. A sheet
// that fails to load does not hold the screen back.
let cssReady: Promise<void> | null = null;
const loadCss = () =>
  (cssReady ??= new Promise<void>((done) => {
    let link = document.querySelector<HTMLLinkElement>(`link[href="${XTERM_CSS}"]`);
    if (link?.sheet) return done();
    if (!link) {
      link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = XTERM_CSS;
      document.head.append(link);
    }
    link.addEventListener("load", () => done(), { once: true });
    link.addEventListener("error", () => done(), { once: true });
  }));
// xterm.js, its stylesheet, and the page's monospace face (`font`), so the screen measures
// its cells once, in the face it draws with, rather than in a fallback that is swapped out.
const loadXterm = (font: string) => {
  const js = (xtermReady ??= (import(/* @vite-ignore */ XTERM_JS) as Promise<Xterm>).catch((e) => {
    xtermReady = null;
    throw e;
  }));
  const face = document.fonts.load(`${FONT_MAX}px ${font}`).catch(() => {});
  return Promise.all([js, loadCss(), face]).then(([xterm]) => xterm);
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

// A theme switch (the toggle sets saved-theme on <html>) recolours every screen in place.
let watchingTheme = false;
function watchTheme() {
  if (watchingTheme) return;
  watchingTheme = true;
  new MutationObserver(() => {
    for (const state of states.values()) {
      for (const term of state.screens) {
        if (term.element) term.options.theme = theme(term.element);
      }
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["saved-theme"] });
}
// The screen in each message's host.
const inline = new WeakMap<HTMLElement, Terminal>();
// Each embed's screen in the feed, with the host and card it is in now: a row drawn afresh
// gets the screen moved into its new host rather than a new one drawn, which would flash.
interface Mounted {
  host: HTMLElement;
  card: HTMLElement;
  term: Terminal;
  resize: ResizeObserver;
  clip: () => void;
}
const mounted = new Map<string, Mounted>();
// Each screen's last cut height, so a host drawn again starts at it rather than at nothing:
// a terminal that grew after its row was laid out would push the chat feed under the reader.
const heights = new Map<string, number>();
// Before a screen has been measured: its text's lines (at most a screen) at the last row
// height a screen measured, or a typical one before any has.
const ROW_GUESS = 17;
let rowMeasured = 0;
const guessHeight = (text: string) =>
  Math.max(1, Math.min(ROWS, text.replace(/\n+$/, "").split("\n").length)) *
  (rowMeasured || ROW_GUESS);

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

// The page's colours, so a screen follows light and dark. Programs' 16 colours are the
// theme's semantic hues (_shell.scss, --gsn-ansi-*), legible on the screen in either theme,
// rather than xterm's defaults, which are made for black and vanish on paper. A bright colour
// is its plain one: the hues are already as strong as the page allows.
function theme(el: Element): ITheme {
  const style = getComputedStyle(el);
  const token = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
  const fg = token("--gsn-fg", "#e8e6e1");
  const ansi = (name: string) => token(`--gsn-ansi-${name}`, fg);
  const hues = {
    red: ansi("red"),
    green: ansi("green"),
    yellow: ansi("yellow"),
    blue: ansi("blue"),
    magenta: ansi("magenta"),
    cyan: ansi("cyan"),
  };
  return {
    ...hues,
    brightRed: hues.red,
    brightGreen: hues.green,
    brightYellow: hues.yellow,
    brightBlue: hues.blue,
    brightMagenta: hues.magenta,
    brightCyan: hues.cyan,
    black: ansi("black"),
    white: ansi("white"),
    brightBlack: ansi("bright-black"),
    brightWhite: ansi("bright-white"),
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

// The font that fits COLS columns in `width`, and the columns that font fits there (one
// spare, as cells round to device pixels).
function fit(width: number, ratio: number, min: number, max: number) {
  const size = Math.max(min, Math.min(max, Math.floor((width / (COLS * ratio)) * 4) / 4));
  return { size, cols: Math.max(COLS, Math.floor(width / (size * ratio)) - 1) };
}

// Sizes a screen to `width`. A change of columns draws the text again from the start at
// the new width: xterm's reflow only rejoins lines that wrapped, and output that moved the
// cursor over a wrapped row (fastfetch's columns) would stay broken.
function refit(
  term: Terminal,
  state: State,
  { size, cols }: { size: number; cols: number },
  done?: () => void,
) {
  if (term.options.fontSize !== size) term.options.fontSize = size;
  if (term.cols === cols) return false;
  term.resize(cols, ROWS);
  // The reset (RIS) goes in the same write as the text, so they are parsed together and no
  // frame shows the screen empty between them.
  term.write(`\x1bc${state.text}`, done);
  return true;
}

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

function makeScreen(
  xterm: Xterm,
  host: HTMLElement,
  { size: fontSize, cols }: { size: number; cols: number },
  scrollback: number,
) {
  watchTheme();
  const term = new xterm.Terminal({
    cols,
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
    // The wheel scrolls the box the screen sits in. xterm would take it first: on the
    // alternate screen it turns the wheel into arrow keys and cancels the scroll.
    host.addEventListener("wheel", (e) => e.stopPropagation(), { capture: true, passive: true });
    // Its row redrawn (a reaction, an edit): the screen moves into the new host as it is.
    const prev = mounted.get(key);
    if (prev && !prev.host.isConnected && prev.term.element) {
      host.style.cssText = prev.host.style.cssText;
      host.append(prev.term.element);
      inline.set(host, prev.term);
      prev.resize.unobserve(prev.card);
      prev.host = host;
      prev.card = host.closest<HTMLElement>(".gsn-cm-term") ?? host;
      prev.resize.observe(prev.card);
      prev.clip();
      continue;
    }
    host.style.height = `${heights.get(key) ?? guessHeight(state.text)}px`;
    inline.set(host, null as unknown as Terminal); // claimed while xterm loads
    void loadXterm(monoFont(host))
      .then((xterm) => {
        if (!host.isConnected) return;
        const ratio = advance(host, monoFont(host));
        // Hidden until its text is parsed and the host cut to it: xterm parses writes later,
        // so the screen would show empty, then fill, then change height.
        host.style.visibility = "hidden";
        let drawn = false;
        const card = host.closest<HTMLElement>(".gsn-cm-term") ?? host;
        const sizing = () => fit(screen.card.clientWidth - 14, ratio, FONT_MIN, FONT_MAX);
        // Only the rows written show: the host is cut to them.
        let frame = 0;
        const clip = () => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => {
            const at = screen.host;
            const lines = at.querySelector<HTMLElement>(".xterm-screen");
            const row = lines ? lines.offsetHeight / ROWS : 0;
            if (row) {
              rowMeasured = row;
              const h = Math.ceil(row * shownRows(term.buffer.active));
              heights.set(key, h);
              // A feed at its end stays there as the screen changes height (a new message
              // under a growing terminal, or one just sent, stays in view).
              const feed = at.closest<HTMLElement>(".gsn-cm-feed");
              const atEnd = !!feed && feed.scrollHeight - feed.scrollTop - feed.clientHeight < 40;
              at.style.height = `${h}px`;
              // Rows past the box's height (_message-content.scss, --gsn-term-max): the
              // chevron that opens it shows.
              const card = at.closest<HTMLElement>(".gsn-cm-term");
              if (card) {
                const max = parseFloat(getComputedStyle(card).getPropertyValue("--gsn-term-max"));
                // The screen's 8px of padding above and below (_message-content.scss).
                card.classList.toggle("tall", h + 16 > max);
              }
              // Smoothly, so it carries on a glide to the end (a send's) rather than cut it.
              if (feed && atEnd)
                feed.scrollTo({
                  top: feed.scrollHeight,
                  behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                    ? "auto"
                    : "smooth",
                });
            }
            if (drawn) at.style.visibility = "";
          });
        };
        const resize = new ResizeObserver(() => {
          if (!refit(term, state, sizing(), clip)) clip();
        });
        const screen: Mounted = { host, card, term: null as unknown as Terminal, resize, clip };
        const term = makeScreen(xterm, host, sizing(), 0);
        screen.term = term;
        mounted.set(key, screen);
        inline.set(host, term);
        term.onWriteParsed(clip);
        resize.observe(card);
        state.screens.add(term);
        term.write(state.text, () => {
          drawn = true;
          clip();
        });
        // Gone with its row, and not moved into a new one: stop feeding it. (A redraw moves
        // it in mountTerminals, before this hears of the old row going.)
        const gone = new MutationObserver(() => {
          if (screen.host.isConnected) return;
          gone.disconnect();
          resize.disconnect();
          cancelAnimationFrame(frame);
          if (mounted.get(key) === screen) mounted.delete(key);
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
  void loadXterm(monoFont(host)).then((xterm) => {
    if (!dlg.open) return;
    const ratio = advance(host, monoFont(host));
    const size = Math.max(VIEWER_FONT_MIN, mounted.get(key)?.term.options.fontSize ?? FONT_MAX);
    const sizing = () => fit(stage.clientWidth - 24, ratio, size, size);
    term = makeScreen(xterm, host, sizing(), VIEWER_SCROLLBACK);
    state.screens.add(term);
    term.write(state.text);
    resize = new ResizeObserver(() => {
      if (term) refit(term, state, sizing());
    });
    resize.observe(stage);
  });
}

// Stops every stream (Chat closed).
export function disposeTerminals() {
  for (const state of states.values()) state.abort?.abort();
  states.clear();
  // Its screens too: the panel goes as a whole, which their rows' watchers do not see.
  for (const screen of mounted.values()) {
    screen.resize.disconnect();
    screen.term.dispose();
  }
  mounted.clear();
}
