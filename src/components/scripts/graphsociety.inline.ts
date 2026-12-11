// Graph Society notes shell: rail actions, in-app tabs, explorer drawer, theme toggle.
// Listeners on `document` are bound once; per-page wiring happens on each `nav` event.
// Every handler checks for #gsn-app so pages rendered with other frames are untouched.

import { wireSearch } from "./gsn-search";
import { mountGraphView, type GraphView } from "./gsn-graph";
import { mountLocalGraph } from "./gsn-local-graph";
import { initExplorerMotion, wireExplorerMotion } from "./gsn-explorer";
import { reachTab, traceTabs } from "./gsn-tabtrace";
import { mountComms } from "./gsn-comms";

type Tab = { slug: string; title: string };
type Theme = "light" | "dark";

const TABS_KEY = "gsn-tabs";
const ACTIVE_KEY = "gsn-tab-active";
const SIDE_KEY = "gsn-side";
const MAX_TABS = 12;
// Same drawing as the `tag` icon in frames/GraphSocietyFrame.tsx.
const TAG_ICON =
  '<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1l8 8a1.4 1.4 0 0 1 0 2l-6.1 6.1a1.4 1.4 0 0 1-2 0z"/><circle cx="8" cy="8" r="1.4"/></svg>';
// The global graph opens as a tab of its own; no note slug contains a colon.
const GRAPH_TAB = "gsn:graph";
// Same drawing as the `graph` icon in frames/GraphSocietyFrame.tsx (the rail button).
const GRAPH_ICON =
  '<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M14 15a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M15 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M3 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M9 17l5 -1.5"/><path d="M6.5 8.5l7.81 5.37"/><path d="M7 7l8 -1"/></svg>';
const isTagSlug = (slug: string) => slug === "tags" || slug.startsWith("tags/");
// A git merge: changelogs (`view: git`) carry it in the tab strip and the explorer.
const GIT_ICON =
  '<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="18" r="2"/><circle cx="7" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><path d="M7 8v8M7 8a4 4 0 0 0 4 4h4"/></svg>';
// The Explorer's binary-tree icon, for fullscreen skills tabs only.
const SKILLS_ICON =
  '<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 20a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M16 4a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M16 20a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M11 12a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M21 12a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M5.058 18.306l2.88 -4.606"/><path d="M10.061 10.303l2.877 -4.604"/><path d="M10.065 13.705l2.876 4.6"/><path d="M15.063 5.7l2.881 4.61"/></svg>';
// A chain link, for the links view (`view: links`). Same drawing as the `links` icon in
// frames/GraphSocietyFrame.tsx and the explorer's .gsn-links mark.
const LINKS_ICON =
  '<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 15l6 -6"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/></svg>';
// An open folder, for folder index pages (content/<folder>/index.md). Same drawing as the
// `folder` icon in frames/GraphSocietyFrame.tsx.
const FOLDER_ICON =
  '<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l2.757 -7.351a1 1 0 0 1 .936 -.649h12.307a1 1 0 0 1 .986 1.164l-.996 5.211a2 2 0 0 1 -1.964 1.625h-14.026a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2h4l3 3h7a2 2 0 0 1 2 2v2"/></svg>';
const isFolderSlug = (slug: string) => slug.endsWith("/index");
// Slugs the frame lists in a `data-gsn-*` attribute (JSON), e.g. notes with a given view.
const listedSlugs = (key: string): string[] => {
  try {
    const slugs = JSON.parse(app()?.dataset[key] ?? "[]");
    return Array.isArray(slugs) ? slugs : [];
  } catch {
    return [];
  }
};

const root = document.documentElement;
const narrow = window.matchMedia("(max-width: 760px)");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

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
    // Private mode: state lasts for this page only.
  }
};

const app = () => document.getElementById("gsn-app");

// Task checkboxes used to be clickable, with each click kept in localStorage as
// "<slug>-checkbox-<n>". They now show the note's own state; drop those leftovers once.
try {
  for (const key of Object.keys(localStorage)) {
    if (/-checkbox-\d+$/.test(key)) localStorage.removeItem(key);
  }
} catch {
  // Storage is unavailable: nothing to clear.
}

// ---------- navigation ----------

function slugUrl(slug: string): URL {
  const base = document.body.dataset.basepath ?? "";
  let path = slug === "index" ? "" : slug;
  if (path.endsWith("/index")) path = path.slice(0, -"index".length);
  return new URL(`${base}/${path}`, window.location.origin);
}

function go(url: URL) {
  if (window.spaNavigate) window.spaNavigate(url, false);
  else window.location.assign(url);
}

// ---------- tabs ----------

// Landing views (`view: home`, `view: construction`) are full-screen pages, not notes,
// so they never take a tab.
const isLandingView = () => !!document.querySelector(".gs-home, [data-gs-construction]");

// Drops a slug from the saved tabs, e.g. one saved before its page became a landing view.
function forgetTab(slug: string) {
  const tabs = load<Tab[]>(TABS_KEY, []);
  const kept = tabs.filter((t) => t?.slug !== slug);
  if (kept.length !== tabs.length) save(TABS_KEY, kept);
}

function syncTabs() {
  const slug = document.body.dataset.slug;
  if (!slug) return;
  if (isLandingView() || slug === COMMS_SLUG) {
    forgetTab(slug);
    return;
  }
  const heading = document.querySelector(".gsn-note .article-title")?.textContent;
  const title = (heading || document.title).trim();

  const tabs = load<Tab[]>(TABS_KEY, []).filter((t) => t && typeof t.slug === "string");
  const prev = load<string | null>(ACTIVE_KEY, null);
  const existing = tabs.findIndex((t) => t.slug === slug);

  // Every note not already open gets its own tab, placed after the one it was opened from.
  if (existing >= 0) tabs[existing].title = title;
  else {
    const at = tabs.findIndex((t) => t.slug === prev);
    if (at < 0) tabs.push({ slug, title });
    else tabs.splice(at + 1, 0, { slug, title });
  }

  while (tabs.length > MAX_TABS) {
    const drop = tabs.findIndex((t) => t.slug !== slug);
    tabs.splice(drop, 1);
  }

  save(TABS_KEY, tabs);
  save(ACTIVE_KEY, slug);
  renderTabs(tabs, slug);
}

function renderTabs(tabs: Tab[], active: string) {
  const bar = document.querySelector<HTMLElement>("#gsn-app .gsn-tabs");
  if (!bar) return;
  const frag = document.createDocumentFragment();
  const changelogs = new Set(listedSlugs("gsnGit"));
  const fullscreenSkills = new Set(listedSlugs("gsnSkillsFullscreen"));
  const linkViews = new Set(listedSlugs("gsnLinks"));

  for (const tab of tabs) {
    const on = tab.slug === active;
    const wrap = document.createElement("div");
    wrap.className = on ? "gsn-tab on" : "gsn-tab";
    wrap.setAttribute("role", "presentation");

    const t = document.createElement("button");
    t.className = "gsn-t";
    t.setAttribute("role", "tab");
    t.setAttribute("aria-selected", String(on));
    t.dataset.gsnTab = tab.slug;
    if (tab.slug === GRAPH_TAB) t.insertAdjacentHTML("beforeend", GRAPH_ICON);
    else if (isTagSlug(tab.slug)) t.insertAdjacentHTML("beforeend", TAG_ICON);
    else if (changelogs.has(tab.slug)) t.insertAdjacentHTML("beforeend", GIT_ICON);
    else if (fullscreenSkills.has(tab.slug)) t.insertAdjacentHTML("beforeend", SKILLS_ICON);
    else if (linkViews.has(tab.slug)) t.insertAdjacentHTML("beforeend", LINKS_ICON);
    else if (isFolderSlug(tab.slug)) t.insertAdjacentHTML("beforeend", FOLDER_ICON);
    const label = document.createElement("span");
    label.textContent = tab.title;
    t.appendChild(label);
    wrap.appendChild(t);

    if (tabs.length > 1) {
      const x = document.createElement("button");
      x.className = "gsn-x";
      x.dataset.gsnClose = tab.slug;
      x.setAttribute("aria-label", `Close ${tab.title}`);
      x.innerHTML =
        '<svg class="gsn-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      wrap.appendChild(x);
    }
    frag.appendChild(wrap);
  }

  bar.replaceChildren(frag);
  traceTabs(bar);
  // Scroll only the tab strip; scrollIntoView would also scroll the locked page.
  const on = bar.querySelector<HTMLElement>(".gsn-tab.on");
  if (on) {
    const left = on.offsetLeft - bar.offsetLeft;
    if (left < bar.scrollLeft) bar.scrollLeft = left;
    else if (left + on.offsetWidth > bar.scrollLeft + bar.clientWidth)
      bar.scrollLeft = left + on.offsetWidth - bar.clientWidth;
  }
}

function closeTab(slug: string) {
  const tabs = load<Tab[]>(TABS_KEY, []);
  if (slug === GRAPH_TAB) {
    const kept = tabs.filter((t) => t.slug !== GRAPH_TAB);
    save(TABS_KEY, kept);
    closeGraph();
    renderTabs(kept, document.body.dataset.slug ?? "");
    return;
  }
  // At least one note stays open; the graph tab alone is not a page to land on.
  if (tabs.filter((t) => t.slug !== GRAPH_TAB).length <= 1) return;
  const i = tabs.findIndex((t) => t.slug === slug);
  if (i < 0) return;
  tabs.splice(i, 1);
  save(TABS_KEY, tabs);

  const current = document.body.dataset.slug;
  if (slug === current) {
    // The nearest note to the left, else to the right; never the graph tab.
    const notes = (list: Tab[]) => list.filter((t) => t.slug !== GRAPH_TAB);
    const next = notes(tabs.slice(0, i)).pop() ?? notes(tabs.slice(i))[0];
    save(ACTIVE_KEY, next.slug);
    go(slugUrl(next.slug));
  } else {
    renderTabs(tabs, activeTab());
  }
}

// Puts a tab at `index` among the other open tabs: a drop from the explorer or the pins (which
// also opens it), or a tab dragged along the strip (redrawn in place).
function placeTab(tab: Tab, index: number, open: boolean) {
  const saved = load<Tab[]>(TABS_KEY, []).filter((t) => t && typeof t.slug === "string");
  const tabs = saved.filter((t) => t.slug !== tab.slug);
  tabs.splice(Math.min(index, tabs.length), 0, saved.find((t) => t.slug === tab.slug) ?? tab);
  save(TABS_KEY, tabs);
  const current = document.body.dataset.slug ?? "";
  if (open && tab.slug === GRAPH_TAB) openGraph();
  else if (open && tab.slug !== current) go(slugUrl(tab.slug));
  else renderTabs(tabs, activeTab());
}

// ---------- global graph tab ----------
// The global graph opens as a tab: our own view (scripts/gsn-graph.ts) takes the stage in
// place of the note and the aside for its details panel. The graph plugin keeps the local
// graph in the aside; its full-screen overlay is never shown (its expand button and Ctrl+G
// open this tab instead).

let graphView: GraphView | null = null;
const activeTab = () => (graphView ? GRAPH_TAB : (document.body.dataset.slug ?? ""));
const savedTabs = () => load<Tab[]>(TABS_KEY, []).filter((t) => t && typeof t.slug === "string");

function openGraph() {
  const el = app();
  const stage = el?.querySelector<HTMLElement>(".gsn-stage");
  if (!el || !stage) return;
  setComms(false);
  const tabs = savedTabs();
  if (!tabs.some((t) => t.slug === GRAPH_TAB)) {
    const at = tabs.findIndex((t) => t.slug === document.body.dataset.slug);
    tabs.splice(at < 0 ? tabs.length : at + 1, 0, { slug: GRAPH_TAB, title: "Global graph" });
    save(TABS_KEY, tabs);
  }
  if (!graphView) {
    // A page without right panels still gets one, for the details.
    let aside = stage.querySelector<HTMLElement>(":scope > .gsn-aside");
    const made = !aside;
    if (!aside) {
      aside = document.createElement("aside");
      aside.className = "gsn-aside";
      stage.append(aside);
    }
    const host = aside;
    // The class first: it hides the note column, so the view measures the stage it will fill.
    el.classList.add("graph-tab");
    const view = mountGraphView({
      stage,
      aside: host,
      focus: document.body.dataset.slug ?? "index",
      open: (slug) => go(slugUrl(slug)),
    });
    graphView = {
      escape: view.escape,
      destroy: () => {
        view.destroy();
        if (made) host.remove();
      },
    };
  }
  renderTabs(tabs, GRAPH_TAB);
}

function closeGraph() {
  if (!graphView) return;
  graphView.destroy();
  graphView = null;
  app()?.classList.remove("graph-tab");
  renderTabs(savedTabs(), activeTab());
}

// Per page: the view belongs to the page it was opened on.
function resetGraph(el: HTMLElement) {
  graphView = null;
  el.classList.remove("graph-tab");
  window.addCleanup?.(() => {
    graphView?.destroy();
    graphView = null;
  });
}

// The plugin's expand button (on the local graph) opens the tab, not the overlay. Capture
// phase, so it runs before the button's own listener.
document.addEventListener(
  "click",
  (e) => {
    const icon = (e.target as Element | null)?.closest?.("#gsn-app .global-graph-icon");
    if (!icon) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    openGraph();
  },
  true,
);

// The local graph: our hop rings (scripts/gsn-local-graph.ts) drawn over the graph plugin's
// canvas in the aside, which stays mounted underneath (its expand button still opens the tab).
let unmountLocalGraph: (() => void) | null = null;
document.addEventListener("nav", () => {
  unmountLocalGraph?.();
  unmountLocalGraph = null;
  const host = document.querySelector<HTMLElement>("#gsn-app .graph > .graph-outer");
  const slug = document.body.dataset.slug;
  if (!host || !slug) return;
  unmountLocalGraph = mountLocalGraph(host, slug, (to) => go(slugUrl(to)));
});

initExplorerMotion({ slugUrl, placeTab, decorate: markViews });

// ---------- chat ----------
// Chat lives at /chat (content/chat.md, unlisted): on that page
// the workspace takes the note's place, the tab strip slides up out of view and the side panel
// shows only rooms and threads (CSS hides the explorer and recent notes). Leaving goes back
// to the page it was opened from.

const COMMS_SLUG = "chat";
const COMMS_BACK_KEY = "gsn-comms-back";
let unmountComms: (() => void) | null = null;

const onCommsPage = () => document.body.dataset.slug === COMMS_SLUG;

// Keep geometry in module state: SPA navigation patches the SVG back to its server
// markup. Each frame paints the current path into whichever SVG is now mounted.
let commsIconProgress = 0;
let commsIconTarget = 0;
let commsIconFrame = 0;

function drawCommsIcon() {
  const icon = app()?.querySelector<SVGPathElement>("[data-gsn-comms-icon]");
  const chat = icon?.getAttribute("data-chat");
  const back = icon?.getAttribute("data-back");
  if (!icon || !chat || !back) return;
  const numbers = /-?\d*\.?\d+/g;
  const arrow = back.match(numbers)!.map(Number);
  let index = 0;
  const path = chat.replace(numbers, (value) => {
    const from = Number(value);
    return String(from + (arrow[index++] - from) * commsIconProgress);
  });
  icon.setAttribute("d", path);
}

function syncCommsButton(open: boolean) {
  const button = app()?.querySelector('[data-gsn-action="comms"]');
  button?.setAttribute("aria-pressed", String(open));
  const label = open ? "Back" : "Chat";
  button?.setAttribute("aria-label", label);
  button?.setAttribute("title", label);
  const target = open ? 1 : 0;
  // Restore the in-flight geometry before the newly patched page can paint.
  drawCommsIcon();
  if (reducedMotion.matches) {
    cancelAnimationFrame(commsIconFrame);
    commsIconFrame = 0;
    commsIconProgress = commsIconTarget = target;
    drawCommsIcon();
    return;
  }
  if (target === commsIconTarget && commsIconFrame) return;
  commsIconTarget = target;
  cancelAnimationFrame(commsIconFrame);
  commsIconFrame = 0;
  if (commsIconProgress === target) return;
  const from = commsIconProgress;
  let previous: number | undefined;
  let elapsed = 0;
  const step = (now: number) => {
    // Mounting a page can occupy the main thread. Resume with a small step
    // instead of jumping over the rest of the morph after a delayed frame.
    elapsed += Math.min(now - (previous ?? now), 32);
    previous = now;
    const t = Math.min(1, elapsed / 280);
    const eased = t * t * (3 - 2 * t);
    commsIconProgress = from + (target - from) * eased;
    drawCommsIcon();
    commsIconFrame = t < 1 ? requestAnimationFrame(step) : 0;
  };
  commsIconFrame = requestAnimationFrame(step);
}

function openCommsPage() {
  if (onCommsPage()) return;
  try {
    sessionStorage.setItem(COMMS_BACK_KEY, window.location.href);
  } catch {
    // Storage is unavailable: the choice lasts only for this visit.
  }
  syncCommsButton(true);
  go(slugUrl(COMMS_SLUG));
}

function leaveCommsPage() {
  let back = "";
  try {
    back = sessionStorage.getItem(COMMS_BACK_KEY) ?? "";
  } catch {
    // Storage is unavailable or its value unreadable: keep the default.
  }
  let url = slugUrl("index");
  try {
    const u = new URL(back);
    if (u.origin === window.location.origin) url = u;
  } catch {
    // No usable page to go back to: leave for the index.
  }
  syncCommsButton(false);
  go(url);
}

function setComms(open: boolean) {
  const el = app();
  if (!el || el.classList.contains("comms") === open) return;
  if (open) closeGraph();
  unmountComms?.();
  unmountComms = null;
  const panel = el.querySelector<HTMLElement>("#gsn-comms");
  const side = el.querySelector<HTMLElement>(".gsn-comms-side");
  // Shown before it is drawn, so the feed can measure itself and open at the latest message.
  el.classList.toggle("comms", open);
  panel?.toggleAttribute("hidden", !open);
  if (open && panel && side) {
    unmountComms = mountComms({
      panel,
      side,
      me: el.querySelector<HTMLElement>(".gsn-comms-me"),
      server: el.querySelector<HTMLElement>(".gsn-comms-server"),
      href: (slug) => slugUrl(slug).pathname,
      closeDrawer: () => setDrawer(false),
    });
  }
  syncCommsButton(open);
  if (open) {
    el.querySelector<HTMLElement>(".gsn-side-scroll")?.scrollTo({ top: 0 });
    setDrawer(false);
  }
}

// ---------- side panel ----------

function toggleSide() {
  const el = app();
  if (!el) return;
  if (narrow.matches) {
    setDrawer(!el.classList.contains("drawer"));
    return;
  }
  setSideClosed(!root.classList.contains("gsn-noside"));
}

function setSideClosed(closed: boolean) {
  root.classList.toggle("gsn-noside", closed);
  try {
    localStorage.setItem(SIDE_KEY, closed ? "closed" : "open");
  } catch {
    // Storage is unavailable: the choice lasts only for this visit.
  }
  syncSideButton();
  syncResizeHandle();
}

// ---------- side panel resize (desktop) ----------
// The width lives in `--gsn-side-w` on <html> (restored before paint by the theme script).
// Dragging below SIDE_COLLAPSE shuts the panel; between that and SIDE_MIN it snaps to SIDE_MIN.

const SIDE_W_KEY = "gsn-side-w";
const SIDE_DEFAULT = 272;
const SIDE_MIN = 200;
const SIDE_MAX = 560;
const SIDE_COLLAPSE = 120;
// Room always left for the note.
const WORK_MIN = 420;

function sideWidth(): number {
  const w = parseFloat(root.style.getPropertyValue("--gsn-side-w"));
  return Number.isFinite(w) ? w : SIDE_DEFAULT;
}

function sideMax(): number {
  const rail = document.querySelector<HTMLElement>("#gsn-app .gsn-rail")?.offsetWidth ?? 56;
  return Math.max(SIDE_MIN, Math.min(SIDE_MAX, window.innerWidth - rail - WORK_MIN));
}

function setSideWidth(w: number, persist: boolean) {
  const width = Math.round(Math.min(sideMax(), Math.max(SIDE_MIN, w)));
  root.style.setProperty("--gsn-side-w", `${width}px`);
  if (persist) {
    try {
      localStorage.setItem(SIDE_W_KEY, String(width));
    } catch {
      // Storage is unavailable: the choice lasts only for this visit.
    }
  }
  syncResizeHandle();
}

function syncResizeHandle() {
  const handle = document.querySelector<HTMLElement>("#gsn-app .gsn-side-resize");
  if (!handle) return;
  const closed = root.classList.contains("gsn-noside");
  handle.setAttribute("aria-valuenow", String(closed ? 0 : sideWidth()));
  handle.setAttribute("aria-valuemin", "0");
  handle.setAttribute("aria-valuemax", String(sideMax()));
}

let resize: { pointer: number; left: number; moved: boolean } | null = null;

document.addEventListener("pointerdown", (e) => {
  const handle = (e.target as Element | null)?.closest<HTMLElement>("#gsn-app .gsn-side-resize");
  if (!handle || narrow.matches || e.button !== 0) return;
  e.preventDefault();
  const side = document.querySelector<HTMLElement>("#gsn-app .gsn-side");
  resize = { pointer: e.pointerId, left: side?.getBoundingClientRect().left ?? 56, moved: false };
  handle.setPointerCapture(e.pointerId);
  root.classList.add("gsn-resizing");
});

document.addEventListener("pointermove", (e) => {
  if (!resize || e.pointerId !== resize.pointer) return;
  const w = e.clientX - resize.left;
  resize.moved = true;
  if (w < SIDE_COLLAPSE) {
    if (!root.classList.contains("gsn-noside")) setSideClosed(true);
  } else {
    if (root.classList.contains("gsn-noside")) setSideClosed(false);
    setSideWidth(w, false);
  }
});

const endResize = (e: PointerEvent) => {
  if (!resize || e.pointerId !== resize.pointer) return;
  if (resize.moved && !root.classList.contains("gsn-noside")) setSideWidth(sideWidth(), true);
  resize = null;
  root.classList.remove("gsn-resizing");
};
document.addEventListener("pointerup", endResize);
document.addEventListener("pointercancel", endResize);

document.addEventListener("dblclick", (e) => {
  if (!(e.target as Element | null)?.closest("#gsn-app .gsn-side-resize") || narrow.matches) return;
  if (root.classList.contains("gsn-noside")) setSideClosed(false);
  setSideWidth(SIDE_DEFAULT, true);
});

document.addEventListener("keydown", (e) => {
  if (!(e.target as Element | null)?.closest?.("#gsn-app .gsn-side-resize") || narrow.matches)
    return;
  const step = e.shiftKey ? 48 : 16;
  const closed = root.classList.contains("gsn-noside");
  switch (e.key) {
    case "ArrowLeft":
      if (closed) break;
      if (sideWidth() - step < SIDE_MIN) setSideClosed(true);
      else setSideWidth(sideWidth() - step, true);
      break;
    case "ArrowRight":
      if (closed) setSideClosed(false);
      else setSideWidth(sideWidth() + step, true);
      break;
    case "Enter":
    case " ":
      setSideClosed(!closed);
      break;
    case "Home":
      setSideClosed(true);
      break;
    case "End":
      if (closed) setSideClosed(false);
      setSideWidth(sideMax(), true);
      break;
    default:
      return;
  }
  e.preventDefault();
});

// A narrower window may no longer fit the stored width.
window.addEventListener("resize", () => {
  if (narrow.matches || sideWidth() <= sideMax()) return;
  setSideWidth(sideMax(), false);
});

function syncSideButton() {
  const open = narrow.matches
    ? !!app()?.classList.contains("drawer")
    : !root.classList.contains("gsn-noside");
  // On /chat the side panel holds rooms, not the explorer: name it by what the button does.
  const chat = onCommsPage();
  const button = document.querySelector('#gsn-app .gsn-rail [data-gsn-action="side"]');
  button?.setAttribute("aria-pressed", String(open));
  const label = chat ? (open ? "Close sidebar" : "Open sidebar") : "Explorer";
  button?.setAttribute("title", label);
  button?.setAttribute("aria-label", chat ? label : "Toggle explorer");
  const burger = document.querySelector("#gsn-app .gsn-burger");
  burger?.setAttribute("aria-expanded", String(open));
  const thing = chat ? "sidebar" : "explorer";
  burger?.setAttribute("aria-label", open ? `Close ${thing}` : `Open ${thing}`);
}

function setDrawer(open: boolean) {
  const el = app();
  if (!el || el.classList.contains("drawer") === open) return;
  el.classList.toggle("drawer", open);
  syncSideButton();
}

// Narrow screens: a swipe in from the left edge opens the drawer, a swipe left closes it.
// Mostly-vertical drags are scrolls and are left alone.
const EDGE = 24; // how close to the left edge a swipe must start to open the drawer
const SWIPE = 48; // horizontal travel that counts as a swipe
let swipe: { x: number; y: number; open: boolean } | null = null;

document.addEventListener(
  "touchstart",
  (e) => {
    swipe = null;
    const el = app();
    if (!el || !narrow.matches || e.touches.length !== 1) return;
    const { clientX: x, clientY: y } = e.touches[0];
    const open = el.classList.contains("drawer");
    if (open || x <= EDGE) swipe = { x, y, open };
  },
  { passive: true },
);

document.addEventListener(
  "touchmove",
  (e) => {
    // A held row being dragged in the drawer is not a swipe.
    if (!swipe || root.classList.contains("gsn-dragging")) return;
    const dx = e.touches[0].clientX - swipe.x;
    const dy = e.touches[0].clientY - swipe.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
    if (Math.abs(dy) > Math.abs(dx)) {
      swipe = null;
    } else if (Math.abs(dx) >= SWIPE) {
      if (swipe.open === dx < 0) setDrawer(!swipe.open);
      swipe = null;
    }
  },
  { passive: true },
);

document.addEventListener("touchend", () => (swipe = null), { passive: true });

// Reader mode is the reader-mode plugin's: it sets `reader-mode` on <html> and announces it.
function syncReaderButton() {
  document
    .querySelector('#gsn-app [data-gsn-action="reader"]')
    ?.setAttribute("aria-pressed", String(root.getAttribute("reader-mode") === "on"));
}
document.addEventListener("readermodechange", syncReaderButton);

// The pre-paint script stores this as a raw string, not JSON.
try {
  root.classList.toggle("gsn-noside", localStorage.getItem(SIDE_KEY) === "closed");
  const storedWidth = Number(localStorage.getItem(SIDE_W_KEY));
  if (storedWidth >= SIDE_MIN && storedWidth <= SIDE_MAX) {
    root.style.setProperty("--gsn-side-w", `${storedWidth}px`);
  }
} catch {
  // Storage is unavailable or its value unreadable: keep the default.
}

// ---------- theme ----------

function currentTheme(): Theme {
  return root.getAttribute("saved-theme") === "dark" ? "dark" : "light";
}

function applyTheme(theme: Theme, persist: boolean) {
  root.setAttribute("saved-theme", theme);
  if (persist) {
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Storage is unavailable: the choice lasts only for this visit.
    }
  }
  document.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
}

prefersDark.addEventListener("change", (e) => {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem("theme");
  } catch {
    // Storage is unavailable or its value unreadable: keep the default.
  }
  if (!stored) applyTheme(e.matches ? "dark" : "light", false);
});

// ---------- explorer folder counts ----------

function countFolders(scope: ParentNode) {
  scope.querySelectorAll<HTMLElement>(".folder-container").forEach((container) => {
    const list = container.parentElement?.querySelector(":scope > .folder-outer > ul");
    if (!list) return;
    const n = list.querySelectorAll(":scope > li:not(.overflow-end)").length;
    let badge = container.querySelector<HTMLElement>(":scope > .gsn-count");
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "gsn-count";
      container.appendChild(badge);
    }
    if (badge.textContent !== String(n)) badge.textContent = String(n);
  });
}

// Explorer links to `view: construction` notes get a construction sign instead of a node,
// changelogs (`view: git`) a git merge, the skill tree a binary tree, and quotes a quote mark.
function markViews(scope: ParentNode) {
  const base = document.body.dataset.basepath ?? "";
  const marks = [
    ["gsn-construction", new Set(listedSlugs("gsnConstruction").map((s) => `${base}/${s}`))],
    ["gsn-git", new Set(listedSlugs("gsnGit").map((s) => `${base}/${s}`))],
    ["gsn-skill-tree", new Set([`${base}/skill-tree`])],
    ["gsn-quotes", new Set([`${base}/quotes`])],
    ["gsn-links", new Set([`${base}/links`])],
    ["gsn-about", new Set([`${base}/about`])],
    ["gsn-now", new Set([`${base}/now`])],
  ] as const;
  scope.querySelectorAll<HTMLAnchorElement>("li > a[href]").forEach((a) => {
    const path = decodeURI(new URL(a.href, window.location.href).pathname).replace(/\/$/, "");
    for (const [cls, set] of marks) {
      const on = set.has(path);
      if (a.classList.contains(cls) !== on) a.classList.toggle(cls, on);
    }
  });
}

// Scrolls the side panel so the current page's explorer entry is in view (centred), without
// touching the page itself: a note's link, or for a folder's index.md, the folder's row.
// Returns false until the explorer has rendered that entry.
function revealActive(el: HTMLElement, explorer: Element): boolean {
  const slug = document.body.dataset.slug ?? "";
  const link =
    explorer.querySelector<HTMLElement>("li > a.active") ??
    (slug.endsWith("/index")
      ? explorer.querySelector<HTMLElement>(
          `.folder-container[data-folderpath="${CSS.escape(slug)}"]`,
        )
      : null);
  if (!link) return false;
  const scroller = el.querySelector<HTMLElement>(".gsn-side-scroll");
  if (!scroller || scroller.clientHeight === 0) return true;
  const box = scroller.getBoundingClientRect();
  const at = link.getBoundingClientRect();
  if (at.top < box.top || at.bottom > box.bottom) {
    scroller.scrollTop += at.top - box.top - (box.height - at.height) / 2;
  }
  return true;
}

// ---------- document listeners (bound once) ----------

document.addEventListener("click", (e) => {
  const el = app();
  if (!el) return;
  const target = e.target as Element | null;
  if (!target) return;

  const action = target.closest<HTMLElement>("[data-gsn-action]");
  if (action && el.contains(action)) {
    // The graph and search plugins close their overlays on any outside click; this click
    // opened them, so it must not reach those document listeners.
    e.stopImmediatePropagation();
    switch (action.dataset.gsnAction) {
      case "search":
        el.querySelector<HTMLElement>(".search-button")?.click();
        break;
      case "graph":
        openGraph();
        break;
      case "reader":
        // The reader-mode plugin's own button (hidden in the side panel) keeps its state.
        el.querySelector<HTMLElement>(".gsn-side .readermode")?.click();
        break;
      case "side":
        toggleSide();
        break;
      case "comms":
        if (onCommsPage()) leaveCommsPage();
        else openCommsPage();
        break;
      case "theme":
        applyTheme(currentTheme() === "dark" ? "light" : "dark", true);
        break;
    }
    return;
  }

  const close = target.closest<HTMLElement>("[data-gsn-close]");
  if (close) {
    e.stopPropagation();
    closeTab(close.dataset.gsnClose!);
    return;
  }

  const tab = target.closest<HTMLElement>("[data-gsn-tab]");
  if (tab) {
    const slug = tab.dataset.gsnTab!;
    if (slug === GRAPH_TAB) {
      openGraph();
    } else if (slug !== document.body.dataset.slug) {
      reachTab(tab);
      go(slugUrl(slug));
    } else closeGraph();
    return;
  }
});

// The tab strip scrolls sideways under a plain mouse wheel.
document.addEventListener(
  "wheel",
  (e) => {
    const bar = (e.target as Element | null)?.closest<HTMLElement>("#gsn-app .gsn-tabs");
    if (!bar || bar.scrollWidth <= bar.clientWidth) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!delta) return;
    e.preventDefault();
    bar.scrollLeft += e.deltaMode === WheelEvent.DOM_DELTA_LINE ? delta * 40 : delta;
  },
  { passive: false },
);

document.addEventListener("keydown", (e) => {
  const el = app();
  if (!el) return;
  const active = document.activeElement;
  const typing =
    !!active &&
    (/^(input|textarea|select)$/i.test(active.tagName) ||
      (active as HTMLElement).isContentEditable);
  if (e.key === "Escape") {
    el.classList.remove("drawer");
    syncSideButton();
    // A modal (Preferences) takes its own Escape.
    if (document.querySelector("dialog[open]")) return;
    // Escape in chat, once chat has nothing left to close: one step back in history, as the
    // browser's Back. With nothing to go back to (chat opened in a new tab), it leaves chat.
    if (el.classList.contains("comms") && !el.querySelector(".search-container.active")) {
      if (window.history.length > 1) window.history.back();
      else leaveCommsPage();
      return;
    }
    // The graph tab: Escape lets go of the selected node first, then leaves the tab.
    if (graphView && !el.querySelector(".search-container.active") && !typing) {
      if (!graphView.escape()) closeGraph();
    }
    return;
  }
  const key = e.key.toLowerCase();
  const mod = (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey;
  // /chat has no search or global graph: swallow their shortcuts (Ctrl/⌘+K, Ctrl/⌘+G, "/",
  // "g") before the plugins' document listeners see them. No preventDefault, so typing and
  // browser defaults are untouched.
  if (
    onCommsPage() &&
    ((mod && (key === "k" || key === "g")) ||
      (!e.ctrlKey && !e.metaKey && !e.altKey && (key === "/" || key === "g")))
  ) {
    e.stopImmediatePropagation();
    return;
  }
  // Ctrl/⌘+G is the graph plugin's overlay shortcut; it opens the tab instead. This listener
  // is bound before the plugin's (which rebinds on every nav), so it can stop it.
  if (key === "g" && mod) {
    e.preventDefault();
    e.stopImmediatePropagation();
    openGraph();
    return;
  }
  if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "/") {
    e.preventDefault();
    el.querySelector<HTMLElement>(".search-button")?.click();
  } else if (key === "g") {
    if (graphView) closeGraph();
    else openGraph();
  }
});

narrow.addEventListener("change", () => {
  app()?.classList.remove("drawer");
  syncSideButton();
});

// ---------- note properties ----------

const CHEVRON =
  '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

// Each property label becomes a button that folds its value box away. The value's
// children move into an inner wrapper so the box can animate its height via grid rows.
function wirePropertyToggles(scope: ParentNode) {
  scope.querySelectorAll<HTMLElement>(".gsn-aside .note-properties-row").forEach((row, i) => {
    const key = row.querySelector<HTMLElement>(".note-properties-key");
    const value = row.querySelector<HTMLElement>(".note-properties-value");
    if (!key || !value || key.querySelector(".gsn-prop-toggle")) return;

    const inner = document.createElement("div");
    inner.className = "gsn-prop-inner";
    inner.append(...value.childNodes);
    value.append(inner);
    value.id ||= `gsn-prop-value-${i}`;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "gsn-prop-toggle";
    button.setAttribute("aria-expanded", "true");
    button.setAttribute("aria-controls", value.id);
    button.append(...key.childNodes);
    button.insertAdjacentHTML("beforeend", CHEVRON);
    key.append(button);
  });
}

document.addEventListener("click", (e) => {
  const button = (e.target as Element | null)?.closest<HTMLElement>("#gsn-app .gsn-prop-toggle");
  if (!button) return;
  const expanded = button.getAttribute("aria-expanded") !== "false";
  button.setAttribute("aria-expanded", String(!expanded));
  button.closest(".note-properties-row")?.classList.toggle("collapsed", expanded);
});

// ---------- contents follow the article ----------

// As the note scrolls, keep the "On this page" entry for the current section in view in the
// right panel. The current section is the last heading scrolled past the top of the note (the
// last one at the very bottom). The panel only moves when that section changes and its entry
// has drifted into the panel's outer quarters, so it never fights the reader for long.
function followContents(el: HTMLElement) {
  const scroller = el.querySelector<HTMLElement>(".gsn-scroll");
  const aside = el.querySelector<HTMLElement>(".gsn-aside");
  if (!scroller || !aside) return;
  const entries = [...aside.querySelectorAll<HTMLAnchorElement>(".toc-content a[data-for]")]
    .map((link) => ({ link, heading: document.getElementById(link.dataset.for!) }))
    .filter((e): e is { link: HTMLAnchorElement; heading: HTMLElement } => !!e.heading);
  if (entries.length === 0) return;

  let current: HTMLAnchorElement | null = null;
  let frame = 0;
  const update = () => {
    frame = 0;
    fillContents(scroller, entries);
    // Narrow layouts stack the panel under the note; there is nothing to follow then.
    if (aside.scrollHeight <= aside.clientHeight || getComputedStyle(aside).overflowY === "visible")
      return;
    const line = scroller.getBoundingClientRect().top + 96;
    let at = entries[0];
    for (const e of entries) {
      if (e.heading.getBoundingClientRect().top <= line) at = e;
      else break;
    }
    if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2) {
      at = entries[entries.length - 1];
    }
    if (at.link === current) return;
    current = at.link;

    const box = aside.getBoundingClientRect();
    const link = at.link.getBoundingClientRect();
    const margin = box.height / 4;
    if (link.top < box.top + margin || link.bottom > box.bottom - margin) {
      aside.scrollTo({
        top: aside.scrollTop + link.top - box.top - (box.height - link.height) / 2,
        behavior: reducedMotion.matches ? "auto" : "smooth",
      });
    }
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  scroller.addEventListener("scroll", schedule, { passive: true });
  schedule();
  window.addCleanup?.(() => {
    scroller.removeEventListener("scroll", schedule);
    cancelAnimationFrame(frame);
  });
}

// The contents rail fills with the reading position, continuously rather than heading by
// heading: each entry's stretch of rail is lit by how far the reader is through its section,
// so halfway through the second section the line stands halfway down the second entry. The
// reading line rides 96px below the top of the note and eases down to the bottom edge over the
// last screens, so the final section fills as the note runs out.
function fillContents(
  scroller: HTMLElement,
  entries: { link: HTMLAnchorElement; heading: HTMLElement }[],
) {
  const top = scroller.getBoundingClientRect().top;
  const max = scroller.scrollHeight - scroller.clientHeight;
  const t = max > 0 ? Math.min(1, scroller.scrollTop / max) : 1;
  const line = scroller.scrollTop + 96 + (scroller.clientHeight - 96) * t ** 3;
  const at = entries.map((e) => e.heading.getBoundingClientRect().top - top + scroller.scrollTop);
  entries.forEach((e, i) => {
    const start = at[i];
    const end = i + 1 < at.length ? at[i + 1] : scroller.scrollHeight;
    const fill = Math.max(0, Math.min(1, (line - start) / Math.max(1, end - start)));
    const li = e.link.parentElement!;
    li.style.setProperty("--gsn-fill", fill.toFixed(4));
    li.classList.toggle("gsn-read", fill > 0);
  });
}

// ---------- explorer heading ----------

// Collapsing from deep in a long list: return the side panel to the explorer's top first.
// The heading is sticky, so it doesn't move; otherwise, once the shrinking list is shorter
// than the distance scrolled, the panel's scroll clamps and pulls the heading off the top.
document.addEventListener(
  "click",
  (e) => {
    const heading = (e.target as Element | null)?.closest(
      "#gsn-app .gsn-side button.desktop-explorer",
    );
    const explorer = heading?.closest<HTMLElement>(".explorer");
    const scroller = explorer?.closest<HTMLElement>(".gsn-side-scroll");
    if (!explorer || !scroller || explorer.classList.contains("collapsed")) return;
    const top =
      explorer.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop;
    if (scroller.scrollTop > top) scroller.scrollTop = top;
  },
  true,
);

// ---------- construction notes in the explorer ----------

// Rest on a construction note for a moment and its title cycles to "Under construction",
// holds, then cycles back: once per hover. Leaving early cancels it and restores the title.
// The cycling is graphcraft's TextCycler (window.gsTextCycler).
type TextCyclerApi = { swap(el: HTMLElement, text: string): void; restore(el: HTMLElement): void };
const textCycler = () => (window as unknown as { gsTextCycler?: TextCyclerApi }).gsTextCycler;
const CONSTRUCTION_LABEL = "Under construction";
const CONSTRUCTION_DELAY = 600; // hover before the title cycles out
const CONSTRUCTION_HOLD = 1200; // how long the label stays once fully in
// The cycler's hand-off: 32ms stagger per character, 420ms per character.
const CONSTRUCTION_SWAP = CONSTRUCTION_LABEL.length * 32 + 420;
const constructionTimers = new WeakMap<HTMLElement, number[]>();

const constructionLink = (target: EventTarget | null) =>
  target instanceof Element
    ? target.closest<HTMLAnchorElement>("#gsn-app .explorer a.gsn-construction")
    : null;

const cancelConstruction = (link: HTMLElement) => {
  constructionTimers.get(link)?.forEach((t) => window.clearTimeout(t));
  constructionTimers.delete(link);
};

document.addEventListener("pointerover", (e) => {
  const link = constructionLink(e.target);
  if (!link || link.contains(e.relatedTarget as Node | null)) return;
  cancelConstruction(link);
  // Arms the sign's colour transition (graphsociety.scss); left off until first hover, so the
  // sign doesn't fade in when the explorer renders on page load.
  link.classList.add("gsn-construction-live");
  constructionTimers.set(link, [
    window.setTimeout(() => {
      textCycler()?.swap(link, CONSTRUCTION_LABEL);
      link.classList.add("gsn-caution");
    }, CONSTRUCTION_DELAY),
    window.setTimeout(
      () => {
        textCycler()?.restore(link);
        link.classList.remove("gsn-caution");
      },
      CONSTRUCTION_DELAY + CONSTRUCTION_SWAP + CONSTRUCTION_HOLD,
    ),
  ]);
});

document.addEventListener("pointerout", (e) => {
  const link = constructionLink(e.target);
  if (!link || link.contains(e.relatedTarget as Node | null)) return;
  cancelConstruction(link);
  textCycler()?.restore(link);
  link.classList.remove("gsn-caution");
});

// ---------- per page ----------

function wireArticleCopy(scope: HTMLElement) {
  const button = scope.querySelector<HTMLButtonElement>(".gsn-copy");
  const source = scope.querySelector("[data-gsn-copy-source]");
  const label = scope.querySelector<HTMLElement>(".gsn-copy-label");
  const status = scope.querySelector<HTMLElement>(".gsn-copy-status");
  if (!button || !source || !label || !status) return;
  let timer: number | undefined;
  let disposed = false;

  const feedback = (message: string) => {
    clearTimeout(timer);
    status.textContent = message;
    button.style.setProperty("--copy-label-width", `${message.length + 1}ch`);
    button.classList.add("is-confirmed");
    const cycler = textCycler();
    if (cycler) {
      cycler.swap(label, "");
      cycler.swap(label, message);
    } else label.textContent = message;
    // Hold for two seconds after the textcycler's entrance completes.
    timer = window.setTimeout(
      () => {
        if (disposed) return;
        if (cycler) cycler.restore(label);
        else label.textContent = "";
        button.classList.remove("is-confirmed");
        status.textContent = "";
      },
      2000 + (reducedMotion.matches ? 200 : message.length * 32 + 420),
    );
  };

  const copy = async () => {
    button.disabled = true;
    try {
      const markdown: unknown = JSON.parse(source.textContent ?? "null");
      if (typeof markdown !== "string") throw new Error("Missing article Markdown");
      await navigator.clipboard.writeText(markdown);
      if (!disposed) feedback("Copied!");
    } catch {
      if (!disposed) feedback("Copy failed");
    } finally {
      if (!disposed) button.disabled = false;
    }
  };
  button.addEventListener("click", copy);
  window.addCleanup?.(() => {
    disposed = true;
    clearTimeout(timer);
    button.removeEventListener("click", copy);
  });
}

document.addEventListener("nav", () => {
  const el = app();
  if (!el) {
    // Pages outside the notes frame are not notes; make sure none linger as a tab.
    const slug = document.body.dataset.slug;
    if (slug && isLandingView()) forgetTab(slug);
    return;
  }

  el.classList.remove("drawer");
  // Chat is its own page; any other page leaves it.
  el.classList.remove("comms");
  unmountComms?.();
  unmountComms = null;
  el.querySelector<HTMLElement>("#gsn-comms")?.setAttribute("hidden", "");
  el.querySelector('[data-gsn-action="comms"]')?.setAttribute("aria-pressed", "false");
  syncSideButton();
  syncResizeHandle();
  syncReaderButton();
  syncTabs();
  wirePropertyToggles(el);
  followContents(el);
  wireArticleCopy(el);
  resetGraph(el);
  wireExplorerMotion(el);
  window.addCleanup?.(wireSearch(el));
  if (onCommsPage()) setComms(true);
  else syncCommsButton(false);

  // The note scrolls in .gsn-scroll; on narrow layouts the whole stage does.
  if (!window.location.hash) {
    el.querySelectorAll<HTMLElement>(".gsn-stage, .gsn-scroll").forEach((s) => (s.scrollTop = 0));
  }

  const closeDrawer = () => {
    if (el.classList.contains("drawer")) {
      el.classList.remove("drawer");
      syncSideButton();
    }
  };
  const work = el.querySelector(".gsn-work");
  work?.addEventListener("pointerdown", closeDrawer);
  window.addCleanup?.(() => work?.removeEventListener("pointerdown", closeDrawer));

  const explorer = el.querySelector(".gsn-side .explorer");
  if (explorer) {
    let frame = 0;
    // Once per page load (a visit or a tab switch), as soon as the explorer has drawn it.
    let revealed = false;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        countFolders(explorer);
        markViews(explorer);
        if (!revealed) revealed = revealActive(el, explorer);
      });
    };
    const observer = new MutationObserver(schedule);
    observer.observe(explorer, { childList: true, subtree: true });
    schedule();
    window.addCleanup?.(() => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    });
  }
});
