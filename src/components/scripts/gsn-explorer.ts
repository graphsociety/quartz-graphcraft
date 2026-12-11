// Explorer motion for the notes shell, after a drag-and-shuffle list: a lifted row sheds its
// chrome and floats as a bare label under a ring, the rows around it part to open a gap that
// follows the pointer, and on release it slides into the gap and its chrome comes back.
// - Hover: one highlight glides between rows instead of each row lighting up on its own.
// - Personal order: drag a note or folder among its siblings; kept in this browser only.
// - Pins: drag a note, folder or tab into the Pinned section above the explorer; drag a pin
//   out (or press its x) to unpin it. Kept in this browser only.
// - Tabs: drop a row or pin on the tab strip to open it in that spot; tabs drag to reorder.
// Touch starts a drag with a press-and-hold, so a plain swipe still scrolls.

export type Tab = { slug: string; title: string };
type Pin = Tab & { folder?: boolean };

export type ExplorerHooks = {
  slugUrl(slug: string): URL;
  /** Puts `tab` at `index` among the other open tabs; `open` also goes to it. */
  placeTab(tab: Tab, index: number, open: boolean): void;
  /** Gives explorer-style links their view icons (markViews). */
  decorate(scope: ParentNode): void;
};

const PINS_KEY = "gsn-pins";
const ORDER_KEY = "gsn-explorer-order";
const LIFT = 5; // pointer travel (px) before a mouse press becomes a drag
const HOLD = 380; // press-and-hold (ms) before a touch becomes a drag
const SLOP = 8; // touch travel (px) that turns the hold into a scroll
const EDGE = 40; // autoscroll band at the edges of the side panel and the tab strip
const PIN_REACH = 56; // how near the top of the side panel opens an empty pins target
const LABEL_PAD = 10; // the lifted label's side padding (graphsociety.scss .gsn-lift)

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const settleMs = () => (reducedMotion.matches ? 0 : 220);

const load = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const save = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is unavailable: the choice lasts only for this visit.
  }
};

const app = () => document.getElementById("gsn-app");
const root = document.documentElement;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const reflow = (el: HTMLElement) => void el.offsetWidth;

let hooks: ExplorerHooks;

// ---------- rows ----------

type Kind = "row" | "pin" | "tab";
type Item = Pin;

function hrefSlug(a: HTMLAnchorElement): string {
  let path = decodeURI(new URL(a.href, window.location.href).pathname);
  const base = document.body.dataset.basepath ?? "";
  if (base && path.startsWith(base)) path = path.slice(base.length);
  path = path.replace(/^\/+/, "");
  if (path === "") return "index";
  return path.endsWith("/") ? `${path}index` : path;
}

const folderSlug = (container: HTMLElement) => {
  const path = container.dataset.folderpath ?? "";
  return path.endsWith("/index") ? path : `${path}/index`;
};

/** An explorer `li`: a note (li > a) or a folder (li > .folder-container + .folder-outer). */
function explorerItem(li: HTMLElement): Item | null {
  const folder = li.querySelector<HTMLElement>(":scope > .folder-container");
  if (folder) {
    const slug = folderSlug(folder);
    const title = folder.querySelector(".folder-title")?.textContent?.trim();
    return { slug, title: title || slug.replace(/\/index$/, ""), folder: true };
  }
  const a = li.querySelector<HTMLAnchorElement>(":scope > a[href]");
  return a ? { slug: hrefSlug(a), title: a.textContent?.trim() ?? "" } : null;
}

const rowKey = (li: HTMLElement) => {
  const folder = li.querySelector<HTMLElement>(":scope > .folder-container");
  if (folder) return `folder:${folderSlug(folder)}`;
  const a = li.querySelector<HTMLAnchorElement>(":scope > a[href]");
  return a ? hrefSlug(a) : "";
};

const parentKey = (ul: Element) => {
  const folder = ul.closest("li")?.querySelector<HTMLElement>(":scope > .folder-container");
  return folder ? folderSlug(folder) : "";
};

const listItems = (ul: Element) =>
  [...ul.children].filter(
    (c): c is HTMLElement =>
      c instanceof HTMLElement && c.tagName === "LI" && !c.classList.contains("overflow-end"),
  );

/** Where a row's title text sits, without its icon. */
function textRect(node: Element): DOMRect {
  const text = [...node.childNodes].find(
    (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
  );
  if (text) {
    const range = document.createRange();
    range.selectNodeContents(text);
    return range.getBoundingClientRect();
  }
  return (node.querySelector("span") ?? node).getBoundingClientRect();
}

// ---------- personal order ----------

type Order = Record<string, string[]>;

/** Puts `items` (contiguous siblings in `ul`) into the order of `desired`. */
function arrange(ul: Element, items: HTMLElement[], desired: HTMLElement[]) {
  if (desired.every((li, i) => li === items[i])) return;
  const after = items[items.length - 1].nextSibling;
  for (const li of desired) ul.insertBefore(li, after);
}

const lists = (explorer: Element) =>
  explorer.querySelectorAll<HTMLElement>("ul.explorer-ul, .folder-outer > ul");

function applyOrder(explorer: Element) {
  const order = load<Order>(ORDER_KEY, {});
  lists(explorer).forEach((ul) => {
    const items = listItems(ul);
    if (items.length === 0) return;
    // The explorer's own order, for "Reset order"; stamped before any saved order applies.
    items.forEach((li, i) => (li.dataset.gsnAt ??= String(i)));
    const keys = order[parentKey(ul)];
    if (!keys) return;
    const rank = new Map(keys.map((k, i) => [k, i]));
    const known = items
      .filter((li) => rank.has(rowKey(li)))
      .sort((a, b) => rank.get(rowKey(a))! - rank.get(rowKey(b))!);
    // Rows the saved order doesn't know (new notes) keep their place.
    arrange(
      ul,
      items,
      items.map((li) => (rank.has(rowKey(li)) ? known.shift()! : li)),
    );
  });
}

function resetOrder(explorer: Element) {
  save(ORDER_KEY, {});
  lists(explorer).forEach((ul) => {
    const items = listItems(ul);
    if (items.length === 0) return;
    const at = (li: HTMLElement) => Number(li.dataset.gsnAt ?? 0);
    arrange(
      ul,
      items,
      [...items].sort((a, b) => at(a) - at(b)),
    );
  });
  syncReset(explorer);
}

function saveOrder(ul: Element) {
  const order = load<Order>(ORDER_KEY, {});
  order[parentKey(ul)] = listItems(ul).map(rowKey);
  save(ORDER_KEY, order);
}

/** "Reset order" under the explorer list, while a personal order is saved. */
function syncReset(explorer: Element) {
  const content = explorer.querySelector(".explorer-content");
  if (!content) return;
  const custom = Object.keys(load<Order>(ORDER_KEY, {})).length > 0;
  let button = content.querySelector<HTMLButtonElement>(":scope > .gsn-order-reset");
  if (!custom) return button?.remove();
  if (button) return;
  button = document.createElement("button");
  button.type = "button";
  button.className = "gsn-order-reset";
  button.textContent = "Reset order";
  button.title = "Back to the explorer's own order";
  button.addEventListener("click", () => resetOrder(explorer));
  content.querySelector(":scope > ul.explorer-ul")?.after(button);
}

// ---------- pins ----------

const loadPins = () =>
  load<Pin[]>(PINS_KEY, []).filter(
    (p) => p && typeof p.slug === "string" && typeof p.title === "string",
  );

const UNPIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

// Kept last in .gsn-side and placed by `order`: the SPA morph diffs children by position, so
// an extra node before the scroll panel would get the panel rebuilt (and its scroll lost).
function ensurePins(el: HTMLElement): HTMLElement | null {
  const side = el.querySelector<HTMLElement>(".gsn-side");
  if (!side) return null;
  let section = side.querySelector<HTMLElement>(":scope > .gsn-pins");
  if (!section) {
    section = document.createElement("section");
    section.className = "gsn-pins";
    section.setAttribute("aria-label", "Pinned");
    section.innerHTML =
      '<div class="gsn-pins-inner"><h2>Pinned</h2><div class="gsn-pins-list">' +
      '<ul class="gsn-pins-ul"></ul><p class="gsn-pins-hint">Drop here to pin</p></div></div>';
    side.append(section);
  }
  renderPins(section);
  return section;
}

function renderPins(section: HTMLElement) {
  const pins = loadPins();
  const ul = section.querySelector<HTMLElement>(".gsn-pins-ul")!;
  const current = document.body.dataset.slug;
  ul.replaceChildren(
    ...pins.map((pin) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = hooks.slugUrl(pin.slug).href;
      a.dataset.slug = pin.slug;
      a.title = `${pin.title} (drag out to unpin)`;
      if (pin.folder) a.classList.add("gsn-pin-folder");
      if (pin.slug === current) a.classList.add("active");
      const label = document.createElement("span");
      label.textContent = pin.title;
      a.append(label);
      const x = document.createElement("button");
      x.type = "button";
      x.className = "gsn-unpin";
      x.dataset.slug = pin.slug;
      x.setAttribute("aria-label", `Unpin ${pin.title}`);
      x.innerHTML = UNPIN;
      li.append(a, x);
      return li;
    }),
  );
  section.classList.toggle("has-pins", pins.length > 0);
  hooks.decorate(ul);
}

function putPin(pin: Pin, index: number) {
  const pins = loadPins().filter((p) => p.slug !== pin.slug);
  pins.splice(clamp(index, 0, pins.length), 0, pin);
  save(PINS_KEY, pins);
}

function unpin(slug: string) {
  save(
    PINS_KEY,
    loadPins().filter((p) => p.slug !== slug),
  );
}

document.addEventListener("click", (e) => {
  const x = (e.target as Element | null)?.closest<HTMLElement>("#gsn-app .gsn-unpin");
  if (!x) return;
  e.preventDefault();
  unpin(x.dataset.slug ?? "");
  const section = x.closest<HTMLElement>(".gsn-pins");
  if (section) renderPins(section);
});

// ---------- hover glide ----------

// The forum's ledger glides the same way, in its own shade (chat/_forum.scss).
const GLIDE_HOSTS = "#gsn-app .explorer-content, #gsn-app .gsn-pins-list, #gsn-app .gsn-cm-posts";
const GLIDE_ROWS = "li > a, .folder-container, .gsn-cm-post";
let glideHost: HTMLElement | null = null;

// Appended last in its host for the same reason as the pins section.
function glideIn(host: HTMLElement): HTMLElement {
  let glide = host.querySelector<HTMLElement>(":scope > .gsn-glide");
  if (!glide) {
    glide = document.createElement("div");
    glide.className = "gsn-glide";
    host.append(glide);
    host.classList.add("gsn-glide-host");
  }
  return glide;
}

function glideTo(host: HTMLElement, row: Element) {
  const glide = glideIn(host);
  const box = host.getBoundingClientRect();
  const at = row.getBoundingClientRect();
  const showing = glide.classList.contains("on");
  // Coming in from outside, it appears on the row rather than sliding from where it left.
  if (!showing) glide.classList.add("jump");
  glide.style.transform = `translate3d(${at.left - box.left}px, ${at.top - box.top}px, 0)`;
  glide.style.width = `${at.width}px`;
  glide.style.height = `${at.height}px`;
  if (!showing) {
    reflow(glide);
    glide.classList.remove("jump");
    glide.classList.add("on");
  }
}

function glideOut(host: HTMLElement | null) {
  host?.querySelector(":scope > .gsn-glide")?.classList.remove("on");
}

function glideFollow(target: EventTarget | null) {
  const t = target instanceof Element ? target : null;
  const host = t?.closest<HTMLElement>(GLIDE_HOSTS) ?? null;
  if (host !== glideHost) {
    glideOut(glideHost);
    glideHost = host;
  }
  if (!host || !t) return;
  const row = t.closest(GLIDE_ROWS);
  // Between rows (list padding), it holds on the last one.
  if (row && host.contains(row)) glideTo(host, row);
}

document.addEventListener("pointermove", (e) => {
  if (drag || e.pointerType === "touch") return;
  glideFollow(e.target);
});
document.addEventListener("pointerout", (e) => {
  if (drag || !glideHost) return;
  const to = e.relatedTarget as Node | null;
  if (!to || !glideHost.contains(to)) {
    glideOut(glideHost);
    glideHost = null;
  }
});
// Keyboard focus moves it too.
document.addEventListener("focusin", (e) => {
  const t = e.target as Element;
  if (!drag && t.matches?.(":focus-visible")) glideFollow(t);
});
document.addEventListener("focusout", () => {
  if (!drag && glideHost && !glideHost.matches(":hover")) {
    glideOut(glideHost);
    glideHost = null;
  }
});

// ---------- drag ----------

type Zone = "tabs" | "pins" | "side" | null;

/** A vertical list whose rows part to open a gap. `from` is the dragged row, or -1. */
type Shuffle = {
  ul: HTMLElement;
  items: HTMLElement[];
  from: number;
  gap: number;
  at: number;
};

type TabStrip = {
  bar: HTMLElement;
  tabs: HTMLElement[]; // open tabs other than the dragged one
  hidden: HTMLElement | null; // the dragged item's own tab, kept out of the strip meanwhile
  gap: HTMLElement | null;
  at: number;
  home: number; // where the dragged tab came from
  width: number;
};

type Drag = {
  kind: Kind;
  item: Item;
  source: HTMLElement; // explorer li, pin li or .gsn-tab
  pointerId: number;
  x: number;
  y: number;
  offX: number;
  offY: number;
  text: DOMRect; // the source title, at lift
  textDy: number; // title centre below the source row's top
  ghost: HTMLElement;
  ring: HTMLElement;
  zone: Zone;
  scroller: HTMLElement | null;
  explorer: (Shuffle & { tops: number[]; heights: number[] }) | null;
  pins: (Shuffle & { section: HTMLElement }) | null;
  strip: TabStrip | null;
  frame: number;
  done: boolean;
};

type Pending = {
  kind: Kind;
  source: HTMLElement;
  label: Element;
  item: Item;
  pointerId: number;
  x: number;
  y: number;
  touch: boolean;
  timer: number;
  armed: boolean;
};

let pending: Pending | null = null;
let drag: Drag | null = null;
let swallowClick = false;

function pendingFrom(target: Element, e: PointerEvent): Pending | null {
  if (!target.closest("#gsn-app") || target.closest(".gsn-x, .gsn-unpin")) return null;
  const base = {
    pointerId: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    touch: e.pointerType === "touch",
    timer: 0,
    armed: false,
  };

  const tab = target.closest<HTMLElement>(".gsn-tabs .gsn-tab");
  const button = tab?.querySelector<HTMLElement>("[data-gsn-tab]");
  if (tab && button) {
    const slug = button.dataset.gsnTab!;
    const label = button.querySelector("span") ?? button;
    const title = label.textContent?.trim() ?? slug;
    return {
      ...base,
      kind: "tab",
      source: tab,
      label,
      item: { slug, title, folder: slug.endsWith("/index") },
    };
  }

  const pin = target.closest<HTMLElement>(".gsn-pins-ul > li");
  const pinLink = pin?.querySelector<HTMLAnchorElement>(":scope > a");
  if (pin && pinLink) {
    const item = loadPins().find((p) => p.slug === pinLink.dataset.slug);
    const label = pinLink.querySelector("span") ?? pinLink;
    return item ? { ...base, kind: "pin", source: pin, label, item } : null;
  }

  const row = target.closest<HTMLElement>(
    ".explorer-content li > a, .explorer-content .folder-container",
  );
  const li = row?.parentElement;
  const item = li ? explorerItem(li) : null;
  if (row && li && item) {
    const label = row.classList.contains("folder-container")
      ? (row.querySelector(".folder-title") ?? row)
      : row;
    return { ...base, kind: "row", source: li, label, item };
  }
  return null;
}

document.addEventListener("pointerdown", (e) => {
  swallowClick = false;
  if (drag) return;
  clearPending();
  if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const p = pendingFrom(e.target as Element, e);
  if (!p) return;
  pending = p;
  if (p.touch) {
    p.timer = window.setTimeout(() => {
      p.armed = true;
      lift(p, p.x, p.y);
      navigator.vibrate?.(8);
    }, HOLD);
  }
});

function clearPending() {
  if (pending) window.clearTimeout(pending.timer);
  pending = null;
}

document.addEventListener("pointermove", (e) => {
  if (drag) {
    if (e.pointerId !== drag.pointerId) return;
    drag.x = e.clientX;
    drag.y = e.clientY;
    follow();
    return;
  }
  if (!pending || e.pointerId !== pending.pointerId) return;
  const moved = Math.hypot(e.clientX - pending.x, e.clientY - pending.y);
  if (pending.touch) {
    if (moved > SLOP) clearPending();
  } else if (moved > LIFT) {
    lift(pending, e.clientX, e.clientY);
  }
});

document.addEventListener("pointerup", (e) => {
  if (drag && e.pointerId === drag.pointerId) drop();
  clearPending();
});
document.addEventListener("pointercancel", (e) => {
  if (drag && e.pointerId === drag.pointerId) cancel();
  clearPending();
});
document.addEventListener(
  "keydown",
  (e) => {
    if (drag && e.key === "Escape") {
      e.preventDefault();
      e.stopImmediatePropagation();
      cancel();
    }
  },
  true,
);

// Once a press has become a drag, its click must not follow a link or toggle a folder.
document.addEventListener(
  "click",
  (e) => {
    if (!swallowClick) return;
    swallowClick = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true,
);

// Native link dragging would take the pointer away from us.
document.addEventListener("dragstart", (e) => {
  const t = e.target as Element | null;
  if (t?.closest?.("#gsn-app .explorer-content, #gsn-app .gsn-pins, #gsn-app .gsn-tabs"))
    e.preventDefault();
});

// After a hold, the finger drags the row instead of scrolling the panel; no long-press menu.
document.addEventListener(
  "touchmove",
  (e) => {
    if (drag || pending?.armed) e.preventDefault();
  },
  { passive: false },
);
document.addEventListener("contextmenu", (e) => {
  if (drag || pending?.armed) e.preventDefault();
});

function lift(p: Pending, x: number, y: number) {
  pending = null;
  const el = app();
  if (!el) return;
  window.clearTimeout(p.timer);

  const text = textRect(p.label);
  const ghost = document.createElement("div");
  ghost.className = "gsn-lift";
  ghost.textContent = p.item.title;
  const font = getComputedStyle(p.label);
  ghost.style.font = `${font.fontStyle} ${font.fontWeight} ${font.fontSize} / ${font.lineHeight} ${font.fontFamily}`;
  const ring = document.createElement("div");
  ring.className = "gsn-grab-ring";
  document.body.append(ghost, ring);

  const left = text.left - LABEL_PAD;
  const top = text.top + text.height / 2 - ghost.offsetHeight / 2;
  const sourceTop = p.source.getBoundingClientRect().top;

  drag = {
    kind: p.kind,
    item: p.item,
    source: p.source,
    pointerId: p.pointerId,
    x,
    y,
    offX: p.x - left,
    offY: p.y - top,
    text,
    textDy: text.top + text.height / 2 - sourceTop,
    ghost,
    ring,
    zone: null,
    scroller: el.querySelector<HTMLElement>(".gsn-side-scroll"),
    explorer: null,
    pins: null,
    strip: null,
    frame: 0,
    done: false,
  };
  swallowClick = true;
  try {
    el.setPointerCapture(p.pointerId);
  } catch {
    // The pointer is already gone.
  }
  window.getSelection()?.removeAllRanges();
  root.classList.add("gsn-dragging");
  glideOut(glideHost);
  glideHost = null;

  // The ghost starts exactly over the row's title, in the row's hover fill, then lifts.
  ghost.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  ring.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
  reflow(ghost);
  ghost.classList.add("is-lifted");
  ring.classList.add("on");

  if (p.kind === "row") {
    const ul = p.source.parentElement!;
    const items = listItems(ul);
    drag.explorer = {
      ul,
      items,
      from: items.indexOf(p.source),
      gap: outerHeight(p.source),
      at: items.indexOf(p.source),
      tops: [],
      heights: [],
    };
    measureExplorer();
  }

  // Not redrawn here: a dragged pin's row must stay the one in the list.
  const section = el.querySelector<HTMLElement>(".gsn-side > .gsn-pins") ?? ensurePins(el);
  if (section) {
    section.style.top = `${el.querySelector<HTMLElement>(".gsn-side-head")?.offsetHeight ?? 0}px`;
    if (p.kind === "pin") {
      const ul = section.querySelector<HTMLElement>(".gsn-pins-ul")!;
      const items = listItems(ul);
      drag.pins = {
        section,
        ul,
        items,
        from: items.indexOf(p.source),
        gap: outerHeight(p.source),
        at: items.indexOf(p.source),
      };
    }
  }

  if (p.kind === "tab") stripFor(drag, false);
  p.source.classList.add("gsn-drag-source");
  if (p.kind === "tab") p.source.classList.add("gsn-drag-hidden");

  follow();
  drag.frame = requestAnimationFrame(autoscroll);
}

const outerHeight = (el: HTMLElement) => {
  const cs = getComputedStyle(el);
  return el.getBoundingClientRect().height + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom);
};

/** Explorer rows' resting positions, in the side panel's scroll coordinates. */
function measureExplorer() {
  const d = drag!;
  const ex = d.explorer!;
  const panel = d.scroller;
  const offset = panel ? panel.scrollTop - panel.getBoundingClientRect().top : 0;
  ex.items.forEach((li) => (li.style.transform = ""));
  ex.tops = ex.items.map((li) => li.getBoundingClientRect().top + offset);
  ex.heights = ex.items.map(outerHeight);
}

/** The panel's scroll offset that turns a viewport y into a measured explorer position. */
const panelOffset = (d: Drag) =>
  d.scroller ? d.scroller.scrollTop - d.scroller.getBoundingClientRect().top : 0;

function shuffle(s: Shuffle) {
  let j = 0;
  s.items.forEach((li, i) => {
    if (i === s.from) return;
    const shift = (j >= s.at ? s.gap : 0) - (s.from >= 0 && i > s.from ? s.gap : 0);
    li.classList.add("gsn-shuffle");
    li.style.transform = shift ? `translate3d(0, ${shift}px, 0)` : "";
    j++;
  });
}

function settleList(s: Shuffle | null) {
  if (!s) return;
  for (const li of s.items) {
    li.style.transition = "none";
    li.style.transform = "";
    li.classList.remove("gsn-shuffle");
  }
  if (s.items[0]) reflow(s.items[0]);
  for (const li of s.items) li.style.transition = "";
  s.ul.style.paddingBottom = "";
}

function zoneAt(x: number, y: number): Zone {
  const hit = document.elementFromPoint(x, y);
  if (!hit || !app()?.contains(hit)) return null;
  if (hit.closest(".gsn-tabs")) return "tabs";
  if (hit.closest(".gsn-pins")) return "pins";
  if (hit.closest(".gsn-side")) return "side";
  return null;
}

function follow() {
  const d = drag;
  if (!d || d.done) return;
  d.ghost.style.transform = `translate3d(${d.x - d.offX}px, ${d.y - d.offY}px, 0)`;
  d.ring.style.transform = `translate3d(${d.x}px, ${d.y}px, 0)`;
  d.zone = zoneAt(d.x, d.y);
  // Virtual tabs (`gsn:` slugs, e.g. the global graph) are not notes, so they cannot be pinned.
  if (d.zone === "pins" && d.item.slug.startsWith("gsn:")) d.zone = null;

  // Tabs: a gap opens where it would land.
  if (d.zone === "tabs") {
    const s = d.strip ?? stripFor(d, true);
    const box = s.bar.getBoundingClientRect();
    const slot = Math.floor((d.x - box.left + s.bar.scrollLeft) / s.width);
    placeGap(s, clamp(slot, 0, s.tabs.length), true);
  } else if (d.strip) {
    // A dragged tab keeps its own spot open; anything else gives the strip back.
    if (d.kind === "tab") placeGap(d.strip, d.strip.home, true);
    else releaseStrip(d);
  }

  // Pins: rows part (a pin being dragged leaves its slot closed while it is outside).
  const section = app()?.querySelector<HTMLElement>(".gsn-side > .gsn-pins");
  section?.classList.toggle("over", d.zone === "pins");
  // With nothing pinned yet, the drop target covers the top of the explorer, so it only
  // slides in while the pointer heads for the top of the side panel.
  if (section && section.classList.contains("has-pins")) section.classList.add("armed");
  else if (section) {
    const panel = d.scroller?.getBoundingClientRect();
    const inSide = !!panel && d.x >= panel.left && d.x <= panel.right;
    if (!section.classList.contains("armed")) {
      if (inSide && d.y < panel!.top + PIN_REACH) section.classList.add("armed");
    } else if (d.zone !== "pins") {
      // Below both the band and the target (which is still opening at first) closes it.
      const bottom = Math.max(
        section.getBoundingClientRect().bottom,
        panel ? panel.top + PIN_REACH : 0,
      );
      if (!inSide || d.y > bottom + EDGE) section.classList.remove("armed");
    }
  }
  if (d.zone === "pins" && section) {
    const ul = section.querySelector<HTMLElement>(".gsn-pins-ul")!;
    d.pins ??= { section, ul, items: listItems(ul), from: -1, gap: pinRowHeight(ul), at: 0 };
    const s = d.pins;
    const others = s.items.length - (s.from >= 0 ? 1 : 0);
    const slot = Math.floor((d.y - ul.getBoundingClientRect().top) / s.gap);
    s.at = clamp(slot, 0, others);
    shuffle(s);
    // Into an empty list the hint row is the slot; otherwise the list grows by one row.
    if (s.from < 0 && s.items.length > 0) ul.style.paddingBottom = `${s.gap}px`;
  } else if (d.pins) {
    const s = d.pins;
    if (s.from >= 0) {
      s.at = s.items.length - 1;
      shuffle(s);
    } else {
      s.items.forEach((li) => (li.style.transform = ""));
      s.ul.style.paddingBottom = "";
    }
  }
  d.ghost.classList.toggle("is-unpin", d.kind === "pin" && d.zone !== "pins" && d.zone !== "tabs");

  // Explorer: the gap follows the pointer among the row's siblings; anywhere outside the side
  // panel it waits back where the row came from.
  const ex = d.explorer;
  if (ex) {
    if (d.zone === "side") {
      const y = d.y + panelOffset(d);
      let at = 0;
      ex.items.forEach((_, i) => {
        if (i !== ex.from && ex.tops[i] + ex.heights[i] / 2 < y) at++;
      });
      ex.at = at;
    } else ex.at = ex.from;
    shuffle(ex);
  }
}

const pinRowHeight = (ul: HTMLElement) =>
  (ul.firstElementChild as HTMLElement | null)?.offsetHeight ||
  ul.parentElement?.querySelector<HTMLElement>(".gsn-pins-hint")?.offsetHeight ||
  31;

// ---------- tab strip ----------

function stripFor(d: Drag, animate: boolean): TabStrip {
  const bar = app()!.querySelector<HTMLElement>(".gsn-tabs")!;
  const all = [...bar.querySelectorAll<HTMLElement>(":scope > .gsn-tab")];
  const own =
    all.find(
      (t) => t.querySelector<HTMLElement>("[data-gsn-tab]")?.dataset.gsnTab === d.item.slug,
    ) ?? null;
  const width = (own ?? all[0])?.offsetWidth || 200;
  const tabs = all.filter((t) => t !== own);
  const home = own ? all.indexOf(own) : tabs.length;
  const s: TabStrip = { bar, tabs, hidden: own, gap: null, at: home, home, width };
  own?.classList.add("gsn-drag-hidden");
  d.strip = s;
  placeGap(s, s.at, animate, true);
  return s;
}

function placeGap(s: TabStrip, at: number, animate: boolean, force = false) {
  if (s.gap && s.at === at && !force) return;
  if (s.gap) closeGap(s.gap);
  const gap = document.createElement("div");
  gap.className = "gsn-tab-gap";
  gap.setAttribute("aria-hidden", "true");
  s.bar.insertBefore(gap, s.tabs[at] ?? null);
  const full = `${s.width}px`;
  if (animate && !reducedMotion.matches) {
    gap.style.flexBasis = "0px";
    reflow(gap);
  }
  gap.style.flexBasis = full;
  s.gap = gap;
  s.at = at;
}

function closeGap(gap: HTMLElement) {
  if (reducedMotion.matches) return gap.remove();
  gap.style.flexBasis = "0px";
  gap.addEventListener("transitionend", () => gap.remove(), { once: true });
  window.setTimeout(() => gap.remove(), 400);
}

function releaseStrip(d: Drag) {
  const s = d.strip;
  if (!s) return;
  if (s.gap) closeGap(s.gap);
  s.hidden?.classList.remove("gsn-drag-hidden");
  d.strip = null;
}

// ---------- autoscroll ----------

function autoscroll() {
  const d = drag;
  if (!d || d.done) return;
  let moved = false;
  const panel = d.scroller;
  if (panel && (d.zone === "side" || (d.kind === "row" && d.zone === null))) {
    const box = panel.getBoundingClientRect();
    if (d.x >= box.left && d.x <= box.right) {
      const step =
        d.y < box.top + EDGE
          ? -(box.top + EDGE - d.y)
          : d.y > box.bottom - EDGE
            ? d.y - (box.bottom - EDGE)
            : 0;
      if (step) {
        const before = panel.scrollTop;
        panel.scrollTop += Math.ceil(step / 3);
        moved = panel.scrollTop !== before;
      }
    }
  }
  if (d.zone === "tabs" && d.strip) {
    const bar = d.strip.bar;
    const box = bar.getBoundingClientRect();
    const step =
      d.x < box.left + EDGE
        ? -(box.left + EDGE - d.x)
        : d.x > box.right - EDGE
          ? d.x - (box.right - EDGE)
          : 0;
    if (step) {
      const before = bar.scrollLeft;
      bar.scrollLeft += Math.ceil(step / 3);
      moved ||= bar.scrollLeft !== before;
    }
  }
  if (moved) follow();
  d.frame = requestAnimationFrame(autoscroll);
}

// ---------- landing ----------

/** Slides the label to a title position (`left`, vertical centre `cy`), then runs `then`. */
function settle(d: Drag, left: number, cy: number, then: () => void) {
  d.done = true;
  cancelAnimationFrame(d.frame);
  const ms = settleMs();
  d.ghost.style.transition = `transform ${ms}ms cubic-bezier(0.2, 0.7, 0.2, 1), background-color ${ms}ms, box-shadow ${ms}ms, opacity 160ms`;
  d.ghost.classList.add("is-landing");
  d.ghost.style.transform = `translate3d(${left - LABEL_PAD}px, ${cy - d.ghost.offsetHeight / 2}px, 0)`;
  d.ring.classList.remove("on");
  window.setTimeout(() => {
    then();
    finish(d);
  }, ms);
}

function finish(d: Drag) {
  root.classList.remove("gsn-dragging");
  d.source.classList.remove("gsn-drag-source", "gsn-drag-hidden");
  releaseStrip(d);
  settleList(d.explorer);
  settleList(d.pins);
  const section = app()?.querySelector<HTMLElement>(".gsn-side > .gsn-pins");
  section?.classList.remove("armed", "over");
  d.ghost.classList.add("is-gone");
  d.ring.remove();
  window.setTimeout(() => d.ghost.remove(), 160);
  try {
    app()?.releasePointerCapture(d.pointerId);
  } catch {
    // The pointer was already released.
  }
  if (drag === d) drag = null;
}

function landed(el: Element | null | undefined) {
  if (!el || reducedMotion.matches) return;
  el.classList.remove("gsn-landed");
  reflow(el as HTMLElement);
  el.classList.add("gsn-landed");
  el.addEventListener("animationend", () => el.classList.remove("gsn-landed"), { once: true });
}

function cancel() {
  const d = drag;
  if (!d || d.done) return;
  // Back to where it came from: for a tab, its gap is still open there.
  if (d.kind === "tab" && d.strip) placeGap(d.strip, d.strip.home, false);
  if (d.explorer) {
    d.explorer.at = d.explorer.from;
    shuffle(d.explorer);
  }
  const left = d.kind === "tab" && d.strip ? tabTextLeft(d.strip, d.strip.at) : d.text.left;
  const cy =
    d.kind === "tab" && d.strip
      ? stripMiddle(d.strip)
      : d.source.getBoundingClientRect().top + d.textDy;
  settle(d, left, cy, () => {});
}

const stripMiddle = (s: TabStrip) => {
  const box = s.bar.getBoundingClientRect();
  return box.top + box.height / 2;
};
const tabTextLeft = (s: TabStrip, at: number) =>
  s.bar.getBoundingClientRect().left - s.bar.scrollLeft + at * s.width + 16;

function drop() {
  const d = drag;
  if (!d || d.done) return;
  const { kind, item } = d;

  if (d.zone === "tabs" && d.strip) {
    const s = d.strip;
    const at = s.at;
    settle(d, tabTextLeft(s, at), stripMiddle(s), () => {
      s.gap?.remove();
      s.gap = null;
      hooks.placeTab({ slug: item.slug, title: item.title }, at, kind !== "tab");
    });
    return;
  }

  if (d.zone === "pins" && d.pins) {
    const s = d.pins;
    const at = s.at;
    const box = s.ul.getBoundingClientRect();
    const textLeft =
      s.from >= 0
        ? d.text.left
        : (s.ul.querySelector("li > a > span")?.getBoundingClientRect().left ??
          box.left + parseFloat(getComputedStyle(s.ul).paddingLeft) + 29);
    settle(d, textLeft, box.top + at * s.gap + s.gap / 2, () => {
      putPin({ slug: item.slug, title: item.title, ...(item.folder ? { folder: true } : {}) }, at);
      renderPins(s.section);
      s.items = [];
      landed(s.ul.children[at]?.querySelector("a"));
    });
    return;
  }

  if (kind === "pin") {
    // Dropped outside the pins: unpinned.
    d.done = true;
    cancelAnimationFrame(d.frame);
    d.ghost.classList.add("is-gone");
    d.ring.classList.remove("on");
    const section = d.pins?.section;
    window.setTimeout(() => {
      unpin(item.slug);
      if (d.pins) d.pins.items = [];
      if (section) renderPins(section);
      finish(d);
    }, settleMs());
    return;
  }

  if (kind === "row" && d.zone === "side" && d.explorer) {
    const ex = d.explorer;
    const offset = panelOffset(d);
    const others = ex.items.filter((_, i) => i !== ex.from);
    const shiftUp = (li: HTMLElement) => (ex.items.indexOf(li) > ex.from ? ex.gap : 0);
    let top: number;
    if (others.length === 0) top = ex.tops[ex.from];
    else if (ex.at < others.length) {
      const next = others[ex.at];
      top = ex.tops[ex.items.indexOf(next)] - shiftUp(next);
    } else {
      const last = others[others.length - 1];
      const i = ex.items.indexOf(last);
      top = ex.tops[i] + ex.heights[i] - shiftUp(last);
    }
    const at = ex.at;
    settle(d, d.text.left, top - offset + d.textDy, () => {
      if (at === ex.from) return;
      if (at < others.length) ex.ul.insertBefore(d.source, others[at]);
      else others[others.length - 1].after(d.source);
      saveOrder(ex.ul);
      const explorer = ex.ul.closest(".explorer");
      if (explorer) syncReset(explorer);
      landed(d.source.querySelector(":scope > a, :scope > .folder-container"));
    });
    return;
  }

  cancel();
}

// ---------- setup ----------

export function initExplorerMotion(h: ExplorerHooks) {
  hooks = h;
}

/** Per page: the pins section, and the saved order applied whenever the explorer redraws. */
export function wireExplorerMotion(el: HTMLElement) {
  ensurePins(el);
  const explorer = el.querySelector<HTMLElement>(".gsn-side .explorer");
  if (!explorer) return;
  const options = { childList: true, subtree: true };
  const observer = new MutationObserver(() => {
    if (drag) return;
    observer.disconnect();
    applyOrder(explorer);
    syncReset(explorer);
    observer.observe(explorer, options);
  });
  applyOrder(explorer);
  syncReset(explorer);
  observer.observe(explorer, options);
  window.addCleanup?.(() => observer.disconnect());
}
