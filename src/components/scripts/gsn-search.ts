/* eslint-disable no-restricted-syntax -- the mount returns its own teardown, which the caller runs */
// Search overlay dressing for the notes shell. The @quartz-community/search plugin owns the
// query, the index and the result cards; this adds what it lacks around them:
// - an empty state before anything is typed (the loupe figure, idle, answering the pointer),
// - a no-results state (the loupe reads every row and finds nothing; a hairline is drawn
//   from the end of the query down to it),
// - a staggered entrance for result cards, only for cards a keystroke newly brings in,
// - a search icon, a result count and a footer with the figure's read-out and the keys.
import { mountLoupe } from "./hairline";

type Mode = "closed" | "idle" | "empty" | "results";

const SEARCH_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>';
const STAGGER = 45; // ms between cards, as the loupe staggers its rows

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, html = "") => {
  const node = document.createElement(tag);
  node.className = cls;
  if (html) node.innerHTML = html;
  return node;
};

let measure: CanvasRenderingContext2D | null = null;
/** Where the typed text ends, in the input's own box. */
function caretX(input: HTMLInputElement): number {
  measure ??= document.createElement("canvas").getContext("2d");
  const cs = getComputedStyle(input);
  const left = parseFloat(cs.paddingLeft);
  if (!measure) return left;
  measure.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const right = input.clientWidth - parseFloat(cs.paddingRight);
  return Math.min(left + measure.measureText(input.value).width + 4, right);
}

function wireOne(search: HTMLElement): (() => void) | undefined {
  const container = search.querySelector<HTMLElement>(".search-container");
  const space = search.querySelector<HTMLElement>(".search-space");
  const input = search.querySelector<HTMLInputElement>(".search-bar");
  const layout = search.querySelector<HTMLElement>(".search-layout");
  if (!container || !space || !input || !layout) return;

  const icon = el("span", "gsn-search-icon", SEARCH_ICON);
  const count = el("span", "gsn-search-count");
  const thread = el("span", "gsn-search-thread");
  thread.innerHTML = '<svg aria-hidden="true"><path pathLength="1"/></svg>';
  const state = el("div", "gsn-search-state");
  let stage = el("div", "gsn-search-figure");
  const title = el("p", "gsn-search-title");
  const hint = el("p", "gsn-search-hint");
  const clear = el("button", "gsn-search-clear");
  clear.type = "button";
  clear.textContent = "Clear search";
  state.append(stage, title, hint, clear);
  const foot = el("div", "gsn-search-foot");
  const read = el("span", "gsn-search-read");
  foot.append(
    read,
    el("span", "gsn-search-keys", "<kbd>↑↓</kbd> move <kbd>↵</kbd> open <kbd>esc</kbd> close"),
  );
  space.prepend(icon);
  space.append(count, thread, state, foot);
  space.classList.add("gsn-search-dressed");

  let mode: Mode = "closed";
  let unmount: (() => void) | null = null;
  let seen = new Set<string>();

  // Each mount gets a fresh stage: the hairline loop keys its boards by stage element.
  const figure = (m: "idle" | "empty") => {
    unmount?.();
    const fresh = el("div", "gsn-search-figure");
    stage.replaceWith(fresh);
    stage = fresh;
    unmount = mountLoupe(stage, (text) => (read.textContent = `loupe · ${text}`), m);
  };

  /** Draws a hairline from the end of the query to the top of the figure, then lets it go. */
  const drawThread = () => {
    const box = space.getBoundingClientRect();
    const ib = input.getBoundingClientRect();
    const sb = stage.getBoundingClientRect();
    const x0 = ib.left - box.left + caretX(input);
    const y0 = ib.bottom - box.top - 14;
    const x1 = sb.left - box.left + sb.width * 0.56;
    const y1 = sb.top - box.top + sb.height * 0.34;
    const path = thread.querySelector("path")!;
    path.setAttribute("d", `M${x0} ${y0}L${x1} ${y1}`);
    thread.classList.remove("run");
    void thread.offsetWidth; // restart the animation
    thread.classList.add("run");
  };

  const cards = () =>
    Array.from(layout.querySelectorAll<HTMLElement>(".result-card:not(.no-match)"));

  /** Staggers in the cards this render added; cards that stayed keep still. */
  const enter = () => {
    const now = new Set<string>();
    let k = 0;
    for (const card of cards()) {
      const id = card.id || card.getAttribute("href") || "";
      now.add(id);
      if (seen.has(id) || card.classList.contains("gsn-enter")) continue;
      card.style.setProperty("--gsn-delay", `${k++ * STAGGER}ms`);
      card.classList.add("gsn-enter");
    }
    seen = now;
  };

  const sync = () => {
    const query = input.value.trim();
    const open = container.classList.contains("active");
    const none = !!layout.querySelector(".result-card.no-match");
    const found = cards().length;
    const next: Mode = !open
      ? "closed"
      : !query
        ? "idle"
        : none
          ? "empty"
          : found
            ? "results"
            : mode === "closed"
              ? "idle"
              : mode;
    if (next === "results") enter();
    else seen = new Set();

    count.textContent =
      next === "results"
        ? `${String(found).padStart(2, "0")} found`
        : next === "empty"
          ? "0 found"
          : "";
    if (next === "empty") {
      title.textContent = `No results for “${query}”`;
      hint.textContent = "Try fewer words, or filter by #tag.";
    }
    if (next === mode) return;
    const prev = mode;
    mode = next;
    space.dataset.gsnMode = next;

    if (next === "idle") {
      title.textContent = "Search the notes";
      hint.textContent = "Titles, text and #tags. Move over the sheet to read it.";
      figure("idle");
    } else if (next === "empty") {
      figure("empty");
      if (prev !== "closed") requestAnimationFrame(drawThread);
    } else {
      unmount?.();
      unmount = null;
      read.textContent = next === "results" ? "" : read.textContent;
    }
  };

  const onClear = () => {
    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
  };
  clear.addEventListener("click", onClear);
  input.addEventListener("input", sync);
  const watch = new MutationObserver(sync);
  watch.observe(container, { attributes: true, attributeFilter: ["class"] });
  watch.observe(layout, { childList: true, subtree: true });
  sync();

  return () => {
    watch.disconnect();
    input.removeEventListener("input", sync);
    clear.removeEventListener("click", onClear);
    unmount?.();
    for (const node of [icon, count, thread, state, foot]) node.remove();
    space.classList.remove("gsn-search-dressed");
    delete space.dataset.gsnMode;
  };
}

/** Dresses every search overlay under `scope`; returns the tear-down for the page. */
function wireSearch(scope: ParentNode): () => void {
  const undo = Array.from(scope.querySelectorAll<HTMLElement>(".search"))
    .filter((s) => !s.querySelector(".gsn-search-dressed"))
    .map(wireOne);
  return () => undo.forEach((fn) => fn?.());
}

export { wireSearch };
