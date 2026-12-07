// The specimen index (see src/links.ts). The page arrives fully drawn — every specimen
// grouped by day — and this brings it to life: FIG 2.0, a constellation of links connected
// by their colour-coded tags that turns under the pointer, docked at the foot of the right
// sidebar in place of the graph view (selecting a link glides the camera to it and keeps
// only its bonds in view); and search, tag filters and three arrangements of the index,
// whose made groups fold. Everything from the data goes into the DOM as text. Wired per
// mount on `nav`; torn down through addCleanup.

// A module to the type checker, so its names stay out of the other scripts' scope; the
// inline loader strips the export.
import { similarLinks } from "../../util/similar-links";

type Link = {
  id: string;
  no: number;
  dn: number;
  added?: string;
  url: string;
  title: string;
  tags: string[];
  pin?: boolean;
  day?: string;
  created?: string;
  order: number;
  domain: string;
  kind: string;
  path: string;
  note?: string;
  md?: string;
};
type View = "day" | "source" | "kind";

const VIEW_KEY = "gs-links-view";
const FOLD_KEY = "gs-links-folded";
const PINS_KEY = "gs-links-pinned";
const VISIT_PREFIX = "gs-links-visited:";
const CHEVRON =
  '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg>';
const UNPIN_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-x" aria-hidden="true" focusable="false"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M18 6l-12 12"/><path d="M6 6l12 12"/></svg>';
const PIN_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-pin" aria-hidden="true" focusable="false"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M15 4.5l-4 4l-4 1.5l-1.5 1.5l7 7l1.5 -1.5l1.5 -4l4 -4"/><path d="M9 15l-4.5 4.5"/><path d="M14.5 4l5.5 5.5"/></svg>';
const VIEWS: View[] = ["day", "source", "kind"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const pad = (n: number, w = 2) => String(n).padStart(w, "0");
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const norm = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
const trunc = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const hash = (s: string) => {
  let h = 0x811c9dc5;
  for (const c of s) {
    h ^= c.codePointAt(0)!;
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
};
const ymd = (day: string) => day.split("-").map(Number) as [number, number, number];
const fmtDay = (day?: string) => {
  if (!day) return "Undated";
  const [y, m, d] = ymd(day);
  return `${MON[m - 1]} ${pad(d)}, ${y}`;
};

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

// ── FIG 2.0 — the constellation ────────────────────────────────────────────────────────

type NodeKind = "link" | "tag";
type GNode = {
  key: string;
  kind: NodeKind;
  id?: string;
  label: string;
  count: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  born: number;
  p?: { x: number; y: number; f: number; z: number };
  grow?: number;
};
type GEdge = { a: GNode; b: GNode };

const rnd01 = (s: string) => (parseInt(hash(s), 16) % 100000) / 100000;
const spherePos = (key: string, rad: number) => {
  const th = rnd01(`${key}u`) * Math.PI * 2;
  const ph = Math.acos(2 * rnd01(`${key}v`) - 1);
  return {
    x: rad * Math.sin(ph) * Math.cos(th),
    y: rad * Math.cos(ph) * 0.8,
    z: rad * Math.sin(ph) * Math.sin(th),
  };
};

function mount(root: HTMLElement): () => void {
  const json = root.querySelector<HTMLScriptElement>("script[data-links-json]");
  if (!json) return () => {};
  let links: Link[];
  try {
    links = JSON.parse(json.textContent ?? "[]") as Link[];
  } catch {
    return () => {};
  }
  const byId = new Map(links.map((l) => [l.id, l]));
  // Each tag's hue, chosen at build time so chips and the constellation agree.
  let hues: Record<string, number> = {};
  try {
    hues = JSON.parse(root.querySelector("script[data-links-tags]")?.textContent ?? "{}") as Record<
      string,
      number
    >;
  } catch {
    // No colours: tags fall back to ink.
  }
  const W = Math.max(2, String(links.length).length);
  const noOf = (id: string) => pad(byId.get(id)?.no ?? 0, W);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  const cleanups: (() => void)[] = [];
  const on = <E extends Event>(
    target: Pick<EventTarget, "addEventListener" | "removeEventListener">,
    type: string,
    fn: (ev: E) => void,
    opts?: AddEventListenerOptions,
  ) => {
    target.addEventListener(type, fn as EventListener, opts);
    cleanups.push(() => target.removeEventListener(type, fn as EventListener, opts));
  };

  const list = root.querySelector<HTMLElement>(".lk-list")!;
  const empty = root.querySelector<HTMLElement>(".lk-empty");
  const count = root.querySelector<HTMLElement>(".lk-count");
  const search = root.querySelector<HTMLInputElement>(".lk-q");
  const tagindex = root.querySelector<HTMLElement>(".lk-tagindex");
  const scrollPane = root.closest<HTMLElement>(".gsn-scroll");
  const returnTop = el("button", "gs-links lk-return-top", "↑ Return to top");
  returnTop.type = "button";
  returnTop.tabIndex = -1;
  returnTop.setAttribute("aria-hidden", "true");
  // Keep fixed positioning outside the article's query container.
  (document.querySelector("#gsn-app") ?? document.body).append(returnTop);
  const updateReturnTop = () => {
    const bounds = (scrollPane ?? root).getBoundingClientRect();
    const toolbar = root.querySelector<HTMLElement>(".lk-tools")?.getBoundingClientRect();
    const visibleTop = Math.max(0, bounds.top, toolbar?.bottom ?? 0);
    const show =
      list.getBoundingClientRect().top < visibleTop - 1 &&
      bounds.bottom > 0 &&
      bounds.top < window.innerHeight;
    returnTop.classList.toggle("is-visible", show);
    returnTop.setAttribute("aria-hidden", String(!show));
    returnTop.tabIndex = show ? 0 : -1;
    returnTop.style.left = `${Math.min(bounds.right, window.innerWidth) - 24}px`;
    returnTop.style.bottom = `${Math.max(0, window.innerHeight - bounds.bottom) + 20}px`;
  };
  on(returnTop, "click", () => {
    const target =
      scrollPane && scrollPane.scrollHeight > scrollPane.clientHeight ? scrollPane : window;
    target.scrollTo({ top: 0, behavior: reduced.matches ? "instant" : "smooth" });
  });
  if (scrollPane) on(scrollPane, "scroll", updateReturnTop, { passive: true });
  on(window, "scroll", updateReturnTop, { passive: true });
  on(window, "resize", updateReturnTop, { passive: true });
  const topResize = new ResizeObserver(updateReturnTop);
  topResize.observe(scrollPane ?? root);
  cleanups.push(() => {
    topResize.disconnect();
    returnTop.remove();
  });
  updateReturnTop();
  const specs = new Map<string, HTMLElement>();
  root
    .querySelectorAll<HTMLElement>(".lk-spec[data-id]")
    .forEach((s) => specs.set(s.dataset.id!, s));

  // The note's own arrangement (by day, with its remarks), kept to come back to.
  const dayGroups = [...list.querySelectorAll<HTMLElement>(":scope > .lk-group")].map((g) => ({
    el: g,
    rows: g.querySelector<HTMLElement>(".lk-group-in") ?? g,
    ids: [...g.querySelectorAll<HTMLElement>(".lk-spec")].map((s) => s.dataset.id!),
  }));

  let view: View = "day";
  try {
    const saved = localStorage.getItem(VIEW_KEY) as View | null;
    if (saved && VIEWS.includes(saved)) view = saved;
  } catch {
    // Storage blocked.
  }
  const state = {
    q: "",
    tags: new Set<string>(),
    selected: null as string | null,
  };

  // ── Toast ──
  const toastEl = el("div", "lk-toast");
  toastEl.setAttribute("role", "status");
  toastEl.setAttribute("aria-live", "polite");
  root.append(toastEl);
  let toastT: ReturnType<typeof setTimeout> | undefined;
  const toast = (msg: string, err = false) => {
    toastEl.textContent = msg;
    toastEl.classList.toggle("is-err", err);
    toastEl.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("is-on"), 2600);
  };

  // ── Filtering and arrangement ──
  const haystack = new Map(
    links.map((l) => [
      l.id,
      norm(
        `${l.title} ${l.url} ${l.domain} ${l.kind} ${l.note ?? ""} ${l.tags
          .map((t) => `#${t}`)
          .join(" ")} ${fmtDay(l.day)}`,
      ),
    ]),
  );
  const matches = (l: Link) => {
    if (state.tags.size && ![...state.tags].every((t) => l.tags.includes(t))) return false;
    const q = norm(state.q.trim());
    if (!q) return true;
    const hay = haystack.get(l.id)!;
    return q.split(/\s+/).every((w) => hay.includes(w));
  };
  let visible: Link[] = links;

  // Groups folded shut, as `view:label` (days as `day:YYYY-MM-DD`), remembered per browser.
  const folded = new Set<string>();
  try {
    (JSON.parse(localStorage.getItem(FOLD_KEY) ?? "[]") as string[]).forEach((k) => folded.add(k));
  } catch {
    // Storage blocked or bad JSON.
  }
  const saveFolds = () => {
    try {
      localStorage.setItem(FOLD_KEY, JSON.stringify([...folded]));
    } catch {
      // Storage blocked.
    }
  };
  /** Opens or shuts a group; its chevron turns and its rows slide. */
  const setFold = (box: HTMLElement, shut: boolean) => {
    box.classList.toggle("is-folded", shut);
    box.querySelector(".lk-fold")?.setAttribute("aria-expanded", String(!shut));
    const key = box.dataset.fold!;
    if (shut) folded.add(key);
    else folded.delete(key);
    saveFolds();
  };

  const groupHead = (label: string, n: number, sub?: string) => {
    const head = el("div", "lk-day");
    const fold = el("button", "lk-fold");
    fold.type = "button";
    fold.setAttribute("aria-label", `Fold ${label}`);
    fold.setAttribute("aria-expanded", "true");
    fold.innerHTML = CHEVRON;
    head.append(fold, el("span", "lk-mono", label));
    if (sub) head.append(el("span", "lk-mono lk-wk", sub));
    head.append(el("span", "lk-mono lk-n", `${pad(n)} urls / #${links.length}`));
    return head;
  };

  // Personal pins use URLs so edits to titles or dates do not lose them.
  const readPins = () => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(PINS_KEY) ?? "[]");
      return new Set<string>(
        Array.isArray(saved) ? saved.filter((url) => typeof url === "string") : [],
      );
    } catch {
      return new Set<string>();
    }
  };
  let pins = readPins();
  const isPinned = (id: string) => pins.has(byId.get(id)!.url);
  const personal = el("section", "lk-group lk-personal");
  personal.dataset.fold = "personal:pinned";
  personal.setAttribute("aria-label", "Pinned links");
  const pinBody = el("div", "lk-group-body");
  const pinRows = el("div", "lk-group-in");
  pinBody.append(pinRows);
  const dropzone = el("div", "lk-pin-drop", "Drop here to pin at the top");
  const dropSlot = el("div", "lk-pin-drop-slot");
  const dropClip = el("div", "lk-pin-drop-clip");
  dropClip.append(dropzone);
  dropSlot.append(dropClip);
  dropSlot.setAttribute("aria-hidden", "true");
  root.querySelector(".lk-tools")?.append(dropSlot);
  cleanups.push(() => dropSlot.remove());

  const updatePinButtons = () => {
    specs.forEach((spec, id) => {
      const button = spec.querySelector<HTMLButtonElement>(".lk-pin-toggle")!;
      const pinned = isPinned(id);
      button.innerHTML = pinned ? UNPIN_ICON : PIN_ICON;
      button.title = pinned ? "Unpin" : "Pin";
      button.setAttribute("aria-pressed", String(pinned));
      button.setAttribute("aria-label", `${pinned ? "Unpin" : "Pin"} ${byId.get(id)!.title}`);
    });
  };
  specs.forEach((spec, id) => {
    spec.draggable = true;
    const button = el("button", "lk-pin-toggle");
    button.innerHTML = PIN_ICON;
    button.type = "button";
    button.dataset.pinId = id;
    spec.querySelector(".lk-sig")?.append(button);
    cleanups.push(() => {
      spec.removeAttribute("draggable");
      button.remove();
    });
  });
  /** Pins or unpins a link; `top` files it first in the pinned list (a drop on the zone). */
  const setPin = (id: string, pinned: boolean, top = false) => {
    const link = byId.get(id);
    if (!link) return;
    if (pinned && top) pins = new Set([link.url, ...[...pins].filter((url) => url !== link.url)]);
    else if (pinned) pins.add(link.url);
    else pins.delete(link.url);
    try {
      localStorage.setItem(PINS_KEY, JSON.stringify([...pins]));
    } catch {
      toast("Pin saved for this session only; browser storage is unavailable.", true);
    }
    moveRow(id, arrange);
    // Keep the reader at their current position when moving a row into the pin group. A
    // Pinned group the reader folded stays folded: selecting into it would open it.
    if (pinned && !personal.classList.contains("is-folded")) select(id, false);
  };

  // ── Moving a row between groups ──
  // A (un)pinned row folds shut where it was while it opens to full height where it lands, so
  // nothing below jumps. What leaves is a stand-in copy (the real row has already moved); a
  // group that empties or first appears folds or opens whole, head and all.
  const MOVE_MS = 380;
  const MOVE_EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
  const shut = {
    height: "0px",
    paddingTop: "0px",
    paddingBottom: "0px",
    marginTop: "0px",
    marginBottom: "0px",
    borderBottomWidth: "0px",
    opacity: 0,
  };
  const open = (node: HTMLElement) => {
    const cs = getComputedStyle(node);
    return {
      height: `${node.getBoundingClientRect().height}px`,
      paddingTop: cs.paddingTop,
      paddingBottom: cs.paddingBottom,
      marginTop: cs.marginTop,
      marginBottom: cs.marginBottom,
      borderBottomWidth: cs.borderBottomWidth,
      opacity: 1,
    };
  };
  const slide = (node: HTMLElement, frames: Keyframe[]) => {
    node.style.overflow = "hidden";
    node.style.boxSizing = "border-box";
    const anim = node.animate(frames, { duration: MOVE_MS, easing: MOVE_EASE });
    return anim.finished.catch(() => undefined);
  };
  const shown = (node: Element) => node.isConnected && !node.closest("[hidden], .is-folded");
  const leave = (ghost: HTMLElement) => {
    ghost.classList.add("lk-ghost");
    ghost.classList.remove("is-sel", "is-hot");
    [ghost, ...ghost.querySelectorAll<HTMLElement>("[id], [data-id], [data-pin-id]")].forEach(
      (n) => {
        n.removeAttribute("id");
        n.removeAttribute("data-id");
        n.removeAttribute("data-pin-id");
      },
    );
    ghost.querySelectorAll(".lk-glide").forEach((n) => n.remove());
    ghost.draggable = false;
    ghost.setAttribute("aria-hidden", "true");
    ghost.inert = true;
    void slide(ghost, [open(ghost), shut]).then(() => ghost.remove());
  };
  function moveRow(id: string, rearrange: () => void) {
    const spec = specs.get(id);
    if (!spec || reduced.matches || !shown(spec)) {
      rearrange();
      return;
    }
    const fromGroup = spec.closest<HTMLElement>(".lk-group");
    const from = spec.parentElement!;
    // Its neighbours mark the gap it leaves; made arrangements rebuild their groups, so the
    // old parent may not survive, but the neighbouring rows do.
    const next = spec.nextElementSibling?.closest<HTMLElement>(".lk-spec") ?? null;
    const prev = spec.previousElementSibling?.closest<HTMLElement>(".lk-spec") ?? null;
    const rowGhost = spec.cloneNode(true) as HTMLElement;
    const groupGhost = fromGroup?.cloneNode(true) as HTMLElement | undefined;
    const groupsShown = new Map(
      [...list.querySelectorAll<HTMLElement>(":scope > .lk-group")].map((g) => [g, !g.hidden]),
    );
    rearrange();
    // The wash would be left over the gap; it comes back on the next pointer move.
    list.querySelectorAll(".lk-glide.on").forEach((g) => g.classList.remove("on"));

    // Leaving: the whole old group if it emptied, else just the row.
    let ghost: HTMLElement | undefined;
    if (fromGroup?.isConnected && fromGroup.hidden && groupGhost) {
      ghost = groupGhost;
      fromGroup.before(ghost);
    } else if (next && shown(next)) {
      ghost = rowGhost;
      next.before(ghost);
    } else if (prev && shown(prev)) {
      ghost = rowGhost;
      prev.after(ghost);
    } else if (from.isConnected && shown(from)) {
      ghost = rowGhost;
      from.append(ghost);
    }
    if (ghost) leave(ghost);

    // Arriving: the whole new group if it just appeared, else just the row.
    const toGroup = spec.closest<HTMLElement>(".lk-group");
    const arriving = toGroup && groupsShown.get(toGroup) === false ? toGroup : spec;
    if (shown(arriving)) {
      const end = open(arriving);
      void slide(arriving, [shut, end]).then(() => {
        arriving.style.removeProperty("overflow");
        arriving.style.removeProperty("box-sizing");
      });
    }
  }
  let dragging: string | null = null;
  const endDrag = () => {
    dragging = null;
    dropSlot.classList.remove("is-open");
    dropSlot.setAttribute("aria-hidden", "true");
    dropzone.classList.remove("is-over");
    root.classList.remove("is-pinning");
  };
  on<DragEvent>(list, "dragstart", (event) => {
    const spec = (event.target as Element).closest<HTMLElement>(".lk-spec[data-id]");
    if (!spec || !event.dataTransfer) return;
    dragging = spec.dataset.id!;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", byId.get(dragging)!.url);
    select(dragging, false);
    dropSlot.classList.add("is-open");
    dropSlot.setAttribute("aria-hidden", "false");
    root.classList.add("is-pinning");
  });
  on<DragEvent>(dropzone, "dragover", (event) => {
    if (!dragging) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    dropzone.classList.add("is-over");
  });
  on(dropzone, "dragleave", () => dropzone.classList.remove("is-over"));
  on<DragEvent>(dropzone, "drop", (event) => {
    if (!dragging) return;
    event.preventDefault();
    const id = dragging;
    endDrag();
    setPin(id, true, true);
  });
  on(document, "dragend", endDrag);
  on<StorageEvent>(window, "storage", (event) => {
    if (event.key === PINS_KEY || event.key === null) {
      pins = readPins();
      arrange();
    }
  });

  function arrange() {
    // Past the first paint, the entrance never replays (styles/links.scss).
    if (root.classList.contains("is-ready")) root.classList.add("is-settled");
    visible = links.filter(matches);
    const shown = new Set(visible.map((l) => l.id));
    specs.forEach((s, id) => {
      s.hidden = !shown.has(id);
    });
    list.dataset.view = view;
    if (view === "day") {
      list.replaceChildren(
        ...dayGroups.map(({ el: g, rows, ids }) => {
          ids.filter((id) => !isPinned(id)).forEach((id) => rows.append(specs.get(id)!));
          const shut = !!g.dataset.fold && folded.has(g.dataset.fold);
          g.classList.toggle("is-folded", shut);
          g.querySelector(".lk-fold")?.setAttribute("aria-expanded", String(!shut));
          const n = ids.filter((id) => shown.has(id) && !isPinned(id)).length;
          const label = g.querySelector<HTMLElement>(":scope > .lk-day .lk-n");
          if (label) label.textContent = `${pad(n)} urls / #${label.dataset.total ?? links.length}`;
          g.hidden = !n && (!!state.q || state.tags.size > 0 || !g.querySelector(".lk-remark"));
          return g;
        }),
      );
    } else {
      const groups: { label: string; sub?: string; items: Link[] }[] = [];
      {
        const key = (l: Link) => (view === "source" ? l.domain || "—" : l.kind);
        const map = new Map<string, Link[]>();
        visible
          .filter((l) => !pins.has(l.url))
          .forEach((l) => map.set(key(l), [...(map.get(key(l)) ?? []), l]));
        [...map]
          .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
          .forEach(([label, items]) =>
            groups.push({
              label,
              sub:
                view === "source"
                  ? [...new Set(items.map((l) => l.kind))].slice(0, 2).join(" · ")
                  : undefined,
              items: items.sort((a, b) => b.no - a.no),
            }),
          );
      }
      list.replaceChildren(
        ...groups.map((g) => {
          const box = el("div", "lk-group is-made");
          box.dataset.fold = `${view}:${g.label}`;
          // Rows sit in a grid track that eases between 1fr and 0fr as the group folds.
          const body = el("div", "lk-group-body");
          const inner = el("div", "lk-group-in");
          inner.append(...g.items.map((l) => specs.get(l.id)!));
          body.append(inner);
          box.append(groupHead(g.label, g.items.length, g.sub), body);
          if (folded.has(box.dataset.fold)) {
            box.classList.add("is-folded");
            box.querySelector(".lk-fold")?.setAttribute("aria-expanded", "false");
          }
          return box;
        }),
      );
    }
    // The pinned list keeps the order it was filed in: drops go first, the pin button last.
    const pinned = [...pins].flatMap((url) => links.filter((link) => link.url === url));
    pinRows.replaceChildren(...pinned.map((link) => specs.get(link.id)!));
    const pinCount = pinned.filter(matches).length;
    personal.replaceChildren(groupHead("Pinned", pinCount, "saved on this browser"), pinBody);
    personal.hidden = pinCount === 0;
    personal.classList.toggle("is-folded", folded.has(personal.dataset.fold!));
    personal
      .querySelector(".lk-fold")
      ?.setAttribute("aria-expanded", String(!folded.has(personal.dataset.fold!)));
    list.prepend(personal);
    updatePinButtons();
    if (count) count.textContent = `${pad(visible.length)} / ${pad(links.length)} URLs`;
    if (empty) empty.hidden = visible.length > 0;
    root
      .querySelectorAll<HTMLButtonElement>(".lk-seg [data-view]")
      .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
    syncChips();
    G.match = shown;
  }

  function syncChips() {
    root
      .querySelectorAll<HTMLElement>(".lk-chip[data-tag]")
      .forEach((c) => c.classList.toggle("is-on", state.tags.has(c.dataset.tag!)));
    if (!tagindex) return;
    let clear = tagindex.querySelector<HTMLElement>("[data-clear]");
    if (state.tags.size && !clear) {
      clear = el("button", "lk-chip is-on", "Clear filter ×");
      clear.setAttribute("type", "button");
      clear.dataset.clear = "";
      tagindex.prepend(clear);
    } else if (!state.tags.size) clear?.remove();
  }

  /** `from` is the row whose chip was clicked: it holds the selection, wherever it sits. */
  const toggleTag = (tag: string, from?: string) => {
    if (state.tags.has(tag)) state.tags.delete(tag);
    else state.tags.add(tag);
    arrange();
    if (from && visible.some((l) => l.id === from)) {
      select(from, false);
      return;
    }
    if (state.selected && visible.some((l) => l.id === state.selected)) return;
    // Otherwise the first row on screen (pinned rows come first), not the note's first link.
    const first = list.querySelector<HTMLElement>(
      ".lk-group:not([hidden]):not(.is-folded) .lk-spec[data-id]:not([hidden])",
    );
    if (first) select(first.dataset.id!, false);
  };

  const aside = document.querySelector<HTMLElement>("#gsn-app .gsn-aside");
  const similar = el("section", "gs-links lk-similar");
  similar.setAttribute("aria-label", "Similar links");
  const similarTitle = el("h2", "", "Similar links");
  const similarContext = el("p", "lk-similar-context");
  const similarList = el("ul", "lk-similar-list");
  similar.append(similarTitle, similarContext, similarList);
  cleanups.push(() => similar.remove());

  // Key by URL so duplicate entries share history, independent of grouping or title.
  const visits = new Map<string, number>();
  const visitAnchors = () => [
    ...root.querySelectorAll<HTMLAnchorElement>("a.lk-spec-title"),
    ...similar.querySelectorAll<HTMLAnchorElement>("a.lk-similar-link"),
  ];
  const refreshVisits = () => {
    for (const anchor of visitAnchors()) {
      const href = anchor.dataset.url ?? anchor.href;
      let time = visits.get(href);
      try {
        const saved = Number(localStorage.getItem(VISIT_PREFIX + href));
        if (Number.isFinite(saved) && saved > 0) time = Math.max(time ?? 0, saved);
      } catch {
        // Keep the current session's history when storage is unavailable.
      }
      anchor.classList.toggle("is-visited", !!time);
      if (time) anchor.dataset.visitedAt = String(time);
      else delete anchor.dataset.visitedAt;
    }
  };
  const recordVisit = (url: string) => {
    const href = new URL(url, document.baseURI).href;
    const time = Date.now();
    visits.set(href, time);
    try {
      localStorage.setItem(VISIT_PREFIX + href, String(time));
    } catch {
      // Opening a link must still work when storage is blocked or full.
    }
    refreshVisits();
  };
  const trackVisit = (event: MouseEvent) => {
    if (
      event.defaultPrevented ||
      (event.type === "auxclick" ? event.button !== 1 : event.button !== 0)
    )
      return;
    const anchor = (event.target as Element).closest<HTMLAnchorElement>("a.lk-spec-title");
    if (anchor) recordVisit(anchor.href);
  };
  on<MouseEvent>(list, "click", trackVisit);
  on<MouseEvent>(list, "auxclick", trackVisit);
  on<MouseEvent>(similar, "click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const anchor = (event.target as Element).closest<HTMLAnchorElement>("a.lk-similar-link");
    const link = anchor?.dataset.id ? byId.get(anchor.dataset.id) : undefined;
    if (!link) return;
    event.preventDefault();
    // Quartz's router (spa.inline.ts) handles same-page `#…` clicks on window by snapping the
    // target to the very top, under the sticky toolbar, racing the eased scroll below.
    event.stopPropagation();
    // Related entries can be hidden by the current search or tag filters.
    if (!matches(link)) {
      state.q = "";
      state.tags.clear();
      if (search) search.value = "";
      arrange();
    }
    select(link.id, false);
    const spec = specs.get(link.id);
    if (spec) {
      spec.focus({ preventScroll: true });
      bringIntoView(spec);
    }
  });
  on<StorageEvent>(window, "storage", (event) => {
    if (event.key === null || event.key.startsWith(VISIT_PREFIX)) {
      visits.clear();
      refreshVisits();
    }
  });
  refreshVisits();

  function renderSimilar() {
    const selected = state.selected ? byId.get(state.selected) : undefined;
    similarList.replaceChildren();
    similarContext.textContent = selected
      ? `Related to ${selected.title}`
      : "Select a link to find others with shared tags.";
    if (!selected) return;
    const matches = similarLinks(selected, links);
    if (!matches.length) {
      similarContext.textContent = "No other links share tags with this link yet.";
      return;
    }
    for (const { link, shared } of matches) {
      const item = el("li");
      const anchor = el("a", "lk-similar-link", link.title);
      anchor.href = `#l-${link.id}`;
      anchor.dataset.id = link.id;
      anchor.dataset.url = new URL(link.url, document.baseURI).href;
      item.append(
        anchor,
        el("span", "lk-similar-source", link.domain),
        el("span", "lk-similar-tags", shared.map((tag) => `#${tag}`).join(" · ")),
      );
      similarList.append(item);
    }
    refreshVisits();
    similar.scrollTop = 0;
  }
  renderSimilar();

  // ── Bringing a row into view ──
  // The toolbar (search, tags) is sticky, so a row scrolled to the top or the centre of a
  // short pane can land under it. A row out of view instead glides in a quick eased scroll:
  // to sit just below the toolbar (`top`, for jumps), or by as little as shows it (`nearest`,
  // for stepping through the list).
  let scrollRaf = 0;
  cleanups.push(() => cancelAnimationFrame(scrollRaf));
  const bringIntoView = (row: HTMLElement, align: "top" | "nearest" = "top") => {
    const pane =
      scrollPane && scrollPane.scrollHeight > scrollPane.clientHeight ? scrollPane : null;
    const view = pane?.getBoundingClientRect() ?? { top: 0, bottom: window.innerHeight };
    const bar = root.querySelector<HTMLElement>(".lk-tools")?.getBoundingClientRect().bottom ?? 0;
    const top = Math.max(view.top, bar) + 12;
    const r = row.getBoundingClientRect();
    if (r.top >= top && r.bottom <= view.bottom - 12) return;
    const from = pane ? pane.scrollTop : window.scrollY;
    const to =
      align === "nearest" && r.top >= top
        ? from + r.bottom - (view.bottom - 12)
        : from + r.top - top;
    const go = (y: number) => (pane ? (pane.scrollTop = y) : window.scrollTo(0, y));
    cancelAnimationFrame(scrollRaf);
    if (reduced.matches) {
      go(to);
      return;
    }
    const ms = 260;
    const start = performance.now();
    const ease = (t: number) => 1 - (1 - t) ** 3;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      go(from + (to - from) * ease(t));
      if (t < 1) scrollRaf = requestAnimationFrame(tick);
    };
    scrollRaf = requestAnimationFrame(tick);
  };

  /** `reveal` scrolls the row into view: under the toolbar, or "nearest" when stepping. */
  function select(id: string, reveal: boolean | "nearest" = true, fromUser = true) {
    if (!byId.has(id)) return;
    // A link picked from the graph or a `#l-…` URL may sit in a folded group.
    const shut = specs.get(id)?.closest<HTMLElement>(".lk-group.is-folded");
    if (shut) setFold(shut, false);
    state.selected = id;
    renderSimilar();
    specs.forEach((s, sid) => s.classList.toggle("is-sel", sid === id));
    if (fromUser) history.replaceState(history.state, "", `#l-${id}`);
    if (reveal) {
      const s = specs.get(id);
      if (s && !s.hidden) bringIntoView(s, reveal === "nearest" ? "nearest" : "top");
    }
  }

  const step = (by: number) => {
    if (!visible.length) return;
    const order = [
      ...list.querySelectorAll<HTMLElement>(".lk-group:not(.is-folded) .lk-spec:not([hidden])"),
    ].map((s) => s.dataset.id!);
    const i = state.selected ? order.indexOf(state.selected) : -1;
    const next = order[clamp(i + by, 0, order.length - 1)] ?? order[0];
    if (next) {
      select(next, "nearest", true);
      specs.get(next)?.focus({ preventScroll: true });
    }
  };

  // ── Constellation ──
  const fig = root.querySelector<HTMLElement>(".lk-fig");
  const cv = root.querySelector<HTMLCanvasElement>(".lk-cv");
  const angles = root.querySelector<HTMLElement>(".lk-angles");
  // FIG 2.0 takes the graph view's place at the foot of the right sidebar (CSS hides the
  // graph there from first paint). With no sidebar it stays in the note, above the index.
  if (fig) {
    const graph = aside?.querySelector<HTMLElement>(":scope > .graph");
    if (graph) graph.before(fig);
    else if (aside) aside.append(fig);
    else root.querySelector(".lk-work")?.before(fig);
    fig.classList.toggle("is-docked", !!aside);
    fig.hidden = false;
    cleanups.push(() => fig.remove());
  }
  if (fig) fig.before(similar);
  else if (aside) aside.append(similar);
  else root.querySelector(".lk-work")?.before(similar);
  const G = {
    ctx: cv?.getContext("2d") ?? null,
    w: 0,
    h: 0,
    nodes: [] as GNode[],
    edges: [] as GEdge[],
    map: new Map<string, GNode>(),
    yaw: -0.6,
    pitch: 0.42,
    auto: !reduced.matches,
    alpha: 1,
    R: 120,
    scale: 1,
    t: 0,
    hover: null as GNode | null,
    drag: null as null | { x: number; y: number; yaw: number; pitch: number; moved: boolean },
    visible: true,
    col: {} as Record<string, string>,
    mono: "monospace",
    serif: "serif",
    dust: [] as { x: number; y: number; z: number }[],
    match: new Set(links.map((l) => l.id)),
    raf: 0,
    // Camera: the user's wheel zoom, and an eased focus that glides to the selected link.
    zoom: 1,
    focusZoom: 1,
    cx: 0,
    cy: 0,
    cz: 0,
    // The selected link's hubs (its tags) and everything bound to them.
    relFor: null as string | null,
    hubs: new Set<GNode>(),
    rel: new Set<GNode>(),
    // Hubs labelled at rest: only the biggest, so the cloud stays legible.
    labelled: new Set<GNode>(),
    // Tag colours, per theme (oklch lightness and chroma from the stylesheet).
    tagL: 0.68,
    tagC: 0.13,
  };
  /** A tag's colour, or ink for a tag the build gave none. */
  const tagCol = (tag: string) =>
    hues[tag] === undefined ? G.col.muted! : `oklch(${G.tagL} ${G.tagC} ${hues[tag]})`;
  /** A link's colour: that of its first tag. */
  const linkCol = (l: Link) => {
    const t = l.tags[0];
    return t ? tagCol(t) : G.col.fg!;
  };

  /** Recomputes what the selected link is bound to: its hubs, and the links sharing them. */
  const relate = (sel: string | null) => {
    G.relFor = sel;
    G.hubs.clear();
    G.rel.clear();
    const sn = sel ? G.map.get(`l:${sel}`) : undefined;
    if (!sn) return;
    G.rel.add(sn);
    for (const e of G.edges) if (e.a === sn) G.hubs.add(e.b);
    for (const e of G.edges)
      if (G.hubs.has(e.b)) {
        G.rel.add(e.a);
        G.rel.add(e.b);
      }
  };

  const readColors = () => {
    const cs = getComputedStyle(root);
    for (const k of ["bg", "panel", "fg", "fg-2", "muted", "faint", "line", "line-2", "accent"])
      G.col[k] = cs.getPropertyValue(`--lk-${k}`).trim() || "#888";
    G.mono = cs.getPropertyValue("--lk-mono").trim() || "monospace";
    G.tagL = Number(cs.getPropertyValue("--lk-tag-l").trim()) || 0.68;
    G.tagC = Number(cs.getPropertyValue("--lk-tag-c").trim()) || 0.13;
    G.serif = cs.getPropertyValue("--lk-serif").trim() || "serif";
  };

  const SPREAD = 110;
  function build() {
    const counts = new Map<string, number>();
    links.forEach((l) => l.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    const mk = (key: string, kind: NodeKind, label: string, cnt: number, id?: string) => {
      const n: GNode = {
        key,
        kind,
        id,
        label,
        count: cnt,
        ...spherePos(key, SPREAD),
        vx: 0,
        vy: 0,
        vz: 0,
        born: rnd01(key) * 60,
      };
      G.nodes.push(n);
      G.map.set(key, n);
      return n;
    };
    const lnodes = links.map((l) => mk(`l:${l.id}`, "link", l.title, l.tags.length, l.id));
    counts.forEach((count, tag) => mk(`t:${tag}`, "tag", tag, count));
    links.forEach((l, i) => {
      const n = lnodes[i]!;
      l.tags.forEach((tag) => G.edges.push({ a: n, b: G.map.get(`t:${tag}`)! }));
    });
    for (let i = 0; i < 110; i++) {
      const p = spherePos(`dust${i}`, 1);
      const k = 0.6 + rnd01(`dk${i}`) * 0.9;
      G.dust.push({ x: p.x * k * 1.25, y: p.y * k * 1.3, z: p.z * k * 1.25 });
    }
    G.nodes
      .filter((n) => n.kind !== "link")
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .forEach((n) => G.labelled.add(n));
    for (let i = 0; i < 320; i++) tick();
    // Fit at once: easing in from a guess let early frames project points behind the camera.
    G.R = coreRadius();
  }

  /** The radius holding most of the cloud: outliers may run off the edge. */
  const coreRadius = () => {
    const radii = G.nodes.map((n) => Math.hypot(n.x, n.y, n.z)).sort((a, b) => a - b);
    return Math.max(1, radii.at(Math.floor(radii.length * 0.82)) ?? 1);
  };

  function tick() {
    if (G.alpha < 0.003) return;
    const ns = G.nodes;
    const a = G.alpha;
    for (let i = 0; i < ns.length; i++) {
      const p = ns[i]!;
      for (let j = i + 1; j < ns.length; j++) {
        const q = ns[j]!;
        let dx = p.x - q.x;
        let dy = p.y - q.y;
        let dz = p.z - q.z;
        const d2 = dx * dx + dy * dy + dz * dz + 1;
        if (d2 > 250000) continue;
        const d = Math.sqrt(d2);
        const f = (4200 / d2) * a;
        dx /= d;
        dy /= d;
        dz /= d;
        p.vx += dx * f;
        p.vy += dy * f;
        p.vz += dz * f;
        q.vx -= dx * f;
        q.vy -= dy * f;
        q.vz -= dz * f;
      }
    }
    for (const e of G.edges) {
      const p = e.a;
      const q = e.b;
      let dx = q.x - p.x;
      let dy = q.y - p.y;
      let dz = q.z - p.z;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      const f = (d - 78) * 0.035 * a;
      dx /= d;
      dy /= d;
      dz /= d;
      p.vx += dx * f;
      p.vy += dy * f;
      p.vz += dz * f;
      q.vx -= dx * f * 0.5;
      q.vy -= dy * f * 0.5;
      q.vz -= dz * f * 0.5;
    }
    for (const n of ns) {
      n.vx -= n.x * 0.0035 * a;
      n.vy -= n.y * 0.006 * a;
      n.vz -= n.z * 0.0035 * a;
      n.vx *= 0.8;
      n.vy *= 0.8;
      n.vz *= 0.8;
      n.x += n.vx;
      n.y += n.vy;
      n.z += n.vz;
    }
    G.alpha *= 0.992;
  }

  const proj = (x0: number, y0: number, z0: number) => {
    const x = x0 - G.cx;
    const y = y0 - G.cy;
    const z = z0 - G.cz;
    const cy = Math.cos(G.yaw);
    const sy = Math.sin(G.yaw);
    const cp = Math.cos(G.pitch);
    const sp = Math.sin(G.pitch);
    const X = x * cy - z * sy;
    const Z1 = x * sy + z * cy;
    const Y = y * cp - Z1 * sp;
    const Z = y * sp + Z1 * cp;
    const D = G.R * 4.4;
    // A point at or behind the eye would flip or blow up (and a negative radius throws in
    // arc()): hold it at the near plane instead.
    const f = D / Math.max(D * 0.2, D + Z);
    const k = G.scale * G.zoom * G.focusZoom;
    return { x: G.w / 2 + X * f * k, y: G.h * 0.42 + Y * f * k, f, z: Z };
  };
  const fogOf = (f: number) => clamp(0.28 + (0.72 * (f - 0.82)) / 0.45, 0.22, 1);

  function callout(p: { x: number; y: number }, label: string, title: string, strong: boolean) {
    const ctx = G.ctx!;
    const dir = p.x > G.w * 0.6 ? -1 : 1;
    const x1 = p.x + dir * 8;
    const y1 = p.y - 8;
    const x2 = p.x + dir * 34;
    const y2 = p.y - 34;
    const x3 = x2 + dir * 18;
    ctx.globalAlpha = 1;
    ctx.strokeStyle = strong ? G.col.accent! : G.col.muted!;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y2);
    ctx.stroke();
    ctx.fillStyle = strong ? G.col.accent! : G.col.muted!;
    ctx.beginPath();
    ctx.arc(x3, y2, 1.8, 0, 7);
    ctx.fill();
    const t = trunc(title, G.w < 500 ? 24 : 38);
    ctx.font = `italic 500 18px ${G.serif}`;
    const tw = ctx.measureText(t).width;
    const tx = clamp(dir > 0 ? x3 + 7 : x3 - 7 - tw, 10, G.w - tw - 10);
    ctx.fillStyle = G.col.panel!;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(tx - 4, y2 - 20, tw + 8, 34);
    ctx.globalAlpha = 1;
    ctx.textAlign = "left";
    ctx.font = `500 9px ${G.mono}`;
    ctx.fillStyle = strong ? G.col.accent! : G.col.muted!;
    ctx.fillText(label, tx, y2 - 8);
    ctx.font = `italic 500 18px ${G.serif}`;
    ctx.fillStyle = G.col.fg!;
    ctx.fillText(t, tx, y2 + 9);
  }

  function draw() {
    const ctx = G.ctx;
    if (!ctx) return;
    const { w, h, col } = G;
    ctx.clearRect(0, 0, w, h);
    if (!G.nodes.length) return;
    const sel = state.selected;
    const hov = G.hover;
    const gy = G.R * 0.92;
    const rings = [0.42, 0.74, 1.02].map((k) => k * G.R);
    ctx.lineWidth = 1;
    rings.forEach((r, i) => {
      ctx.beginPath();
      for (let k = 0; k <= 96; k++) {
        const a = (k / 96) * Math.PI * 2;
        const p = proj(Math.cos(a) * r, gy, Math.sin(a) * r);
        if (k) ctx.lineTo(p.x, p.y);
        else ctx.moveTo(p.x, p.y);
      }
      ctx.strokeStyle = i === 1 ? col.accent! : col["line-2"]!;
      ctx.globalAlpha = i === 1 ? 0.55 : 1;
      ctx.setLineDash(i === 1 ? [3, 5] : []);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = col["line-2"]!;
    for (let k = 0; k < 72; k++) {
      const a = (k / 72) * Math.PI * 2;
      const r = rings[2]!;
      const l = k % 6 === 0 ? 1.07 : 1.03;
      const p = proj(Math.cos(a) * r, gy, Math.sin(a) * r);
      const q = proj(Math.cos(a) * r * l, gy, Math.sin(a) * r * l);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.7;
    ctx.setLineDash([1, 5]);
    [
      [1, 0],
      [0, 1],
    ].forEach(([cx, cz]) => {
      const p = proj(-cx! * rings[2]!, gy, -cz! * rings[2]!);
      const q = proj(cx! * rings[2]!, gy, cz! * rings[2]!);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.font = `500 9px ${G.mono}`;
    ctx.textAlign = "center";
    ctx.fillStyle = col.accent!;
    (
      [
        ["N", 0, -1],
        ["E", 1, 0],
        ["S", 0, 1],
        ["W", -1, 0],
      ] as const
    ).forEach(([t, cx, cz]) => {
      const p = proj(cx * rings[2]! * 1.16, gy, cz * rings[2]! * 1.16);
      ctx.globalAlpha = 0.4 + 0.6 * fogOf(p.f);
      ctx.fillText(t, p.x, p.y + 3);
    });
    ctx.globalAlpha = 0.55;
    ctx.textAlign = "left";
    {
      const p = proj(rings[1]! * 0.71, gy, rings[1]! * 0.71);
      ctx.fillText(`R ${Math.round(rings[1]!)}`, p.x + 6, p.y + 12);
    }
    {
      const a = proj(0, gy, 0);
      const b = proj(0, -G.R * 1.55, 0);
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = col.accent!;
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 3, 0, 7);
      ctx.stroke();
    }
    // Dust: loose particles in the field.
    ctx.fillStyle = col.muted!;
    for (const d of G.dust) {
      const p = proj(d.x * G.R, d.y * G.R, d.z * G.R);
      ctx.globalAlpha = 0.35 * fogOf(p.f);
      ctx.fillRect(p.x, p.y, 1.2, 1.2);
    }
    for (const n of G.nodes) {
      n.p = proj(n.x, n.y, n.z);
      n.grow = clamp((G.t - n.born) / 40, 0, 1);
    }
    // Bonds take their tag's colour. A selection highlights its own bonds and keeps
    // those of links sharing its tags faint; a tag filter highlights the tag's bonds.
    const filtering = state.tags.size > 0;
    for (const e of G.edges) {
      const A = e.a.p!;
      const B = e.b.p!;
      const lid = e.a.id!;
      const isSel = lid === sel;
      const isHot = hov === e.a || hov === e.b;
      const lit = filtering && state.tags.has(e.b.label);
      const fog = Math.min(fogOf(A.f), fogOf(B.f));
      let al = 0.2 * fog;
      let lw = 1;
      if (!G.match.has(lid)) al *= 0.25;
      else if (lit) al = 0.5 * fog;
      if (sel) {
        if (!G.hubs.has(e.b)) al *= 0.15;
        else if (!isSel) al = 0.3 * fog;
      }
      if (isHot) al = 0.85;
      if (isSel) {
        al = 0.95;
        lw = 1.4;
      }
      if (al < 0.01) continue;
      ctx.strokeStyle = tagCol(e.b.label);
      ctx.globalAlpha = al * Math.min(e.a.grow!, e.b.grow!);
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(B.x, B.y);
      ctx.stroke();
    }
    ctx.lineWidth = 1;
    const sn = sel ? G.map.get(`l:${sel}`) : undefined;
    // Nodes, far to near.
    const order = [...G.nodes].sort((a, b) => b.p!.z - a.p!.z);
    for (const n of order) {
      const p = n.p!;
      const fog = fogOf(p.f);
      const g = n.grow!;
      if (n.kind === "tag") {
        const r = Math.max(0.5, (2.2 + Math.sqrt(n.count) * 1.1) * p.f * g);
        const on = state.tags.has(n.label);
        const lit = on || G.hubs.has(n);
        const hot = hov === n;
        const away = (!!sel && !G.rel.has(n)) || (filtering && !on);
        const c = tagCol(n.label);
        ctx.globalAlpha = fog * (away ? 0.15 : 1);
        ctx.fillStyle = col.panel!;
        ctx.strokeStyle = c;
        ctx.lineWidth = lit || hot ? 2 : 1.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 1;
        if (hot || lit || (!sel && !filtering && G.labelled.has(n))) {
          ctx.font = `500 ${hot ? 10 : 9}px ${G.mono}`;
          ctx.textAlign = "left";
          ctx.fillStyle = c;
          ctx.globalAlpha = fog * (hot || lit ? 1 : 0.85) * g;
          ctx.fillText(`#${n.label}`.toUpperCase(), p.x + r + 5, p.y + 3);
        }
      } else {
        const l = byId.get(n.id!)!;
        const r = Math.max(0.5, (2.4 + (l.pin ? 1.6 : 0) + Math.sqrt(n.count) * 0.5) * p.f * g);
        const isSel = n.id === sel;
        const isHov = hov === n;
        const dim = !G.match.has(n.id!) || (!!sel && !G.rel.has(n));
        ctx.globalAlpha = dim ? fog * 0.14 : fog;
        ctx.fillStyle = isSel ? col.accent! : linkCol(l);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, 7);
        ctx.fill();
        if (l.pin && !isSel) {
          ctx.strokeStyle = col.accent!;
          ctx.globalAlpha = fog * 0.8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r + 2.5, 0, 7);
          ctx.stroke();
        }
        if (isSel) {
          ctx.globalAlpha = 1;
          ctx.strokeStyle = col.accent!;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r + 5, 0, 7);
          ctx.stroke();
          ctx.setLineDash([2, 4]);
          ctx.lineDashOffset = G.t * 0.3;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r + 12 + Math.sin(G.t * 0.05) * 1.5, 0, 7);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.lineDashOffset = 0;
        }
        if (isHov && !isSel) {
          ctx.strokeStyle = col.fg!;
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r + 5, 0, 7);
          ctx.stroke();
        }
      }
    }
    if (sn) callout(sn.p!, `NO. ${noOf(sel!)}`, byId.get(sel!)?.title ?? "", true);
    if (hov && hov.kind === "link" && hov.id !== sel)
      callout(hov.p!, `NO. ${noOf(hov.id!)}`, hov.label, false);
    if (hov && hov.kind === "tag")
      callout(hov.p!, `TAG · ${hov.count} URLs`, `#${hov.label}`, false);
    ctx.globalAlpha = 1;
  }

  const pick = (mx: number, my: number) => {
    let best: GNode | null = null;
    let bd = 1e9;
    for (const n of G.nodes) {
      if (!n.p) continue;
      const dx = n.p.x - mx;
      const dy = n.p.y - my;
      const d = dx * dx + dy * dy;
      const lim = n.kind === "link" ? 12 : 11;
      if (d < lim * lim && d - n.p.f * 40 < bd) {
        bd = d - n.p.f * 40;
        best = n;
      }
    }
    return best;
  };

  let hotRow: HTMLElement | null = null;
  const setHover = (n: GNode | null) => {
    if (G.hover === n) return;
    G.hover = n;
    hotRow?.classList.remove("is-hot");
    hotRow = n && n.kind === "link" ? (specs.get(n.id!) ?? null) : null;
    hotRow?.classList.add("is-hot");
    if (cv) cv.style.cursor = n ? "pointer" : "grab";
  };

  const resize = () => {
    if (!cv || !G.ctx) return;
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    G.w = r.width;
    G.h = r.height;
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
    G.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  function loop() {
    G.t++;
    tick();
    if (G.visible && G.nodes.length && G.w) {
      // Fit the core of the cloud, not its outliers: they may run off the edge.
      if (G.alpha >= 0.003) G.R += (coreRadius() - G.R) * 0.08;
      const sn = state.selected ? G.map.get(`l:${state.selected}`) : undefined;
      if (G.relFor !== (state.selected ?? null)) relate(state.selected ?? null);
      const ease = reduced.matches ? 1 : 0.06;
      G.cx += ((sn ? sn.x : 0) - G.cx) * ease;
      G.cy += ((sn ? sn.y : 0) - G.cy) * ease;
      G.cz += ((sn ? sn.z : 0) - G.cz) * ease;
      G.focusZoom += ((sn ? 1.7 : 1) - G.focusZoom) * ease;
      G.scale += (Math.min(G.w * 0.4, G.h * 0.36) / G.R - G.scale) * 0.1;
      if (G.auto && !G.drag && !G.hover) G.yaw += 0.0017;
      draw();
      if (angles && G.t % 8 === 0)
        angles.textContent = `θ ${Math.round(((((G.yaw * 180) / Math.PI) % 360) + 360) % 360)}° · φ ${Math.round((G.pitch * 180) / Math.PI)}° · ${G.nodes.length} nodes`;
    }
    G.raf = requestAnimationFrame(loop);
  }

  if (cv && G.ctx) {
    readColors();
    build();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver((es) => {
      G.visible = es[0]?.isIntersecting ?? true;
    });
    io.observe(cv);
    const mo = new MutationObserver(() => requestAnimationFrame(readColors));
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["saved-theme", "data-theme", "class"],
    });
    cleanups.push(() => {
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(G.raf);
    });
    on(document, "themechange", () => requestAnimationFrame(readColors));
    on<PointerEvent>(cv, "pointerdown", (e) => {
      G.drag = { x: e.clientX, y: e.clientY, yaw: G.yaw, pitch: G.pitch, moved: false };
    });
    on<PointerEvent>(window, "pointermove", (e) => {
      if (G.drag) {
        const dx = e.clientX - G.drag.x;
        const dy = e.clientY - G.drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) G.drag.moved = true;
        if (G.drag.moved) {
          G.yaw = G.drag.yaw + dx * 0.008;
          G.pitch = clamp(G.drag.pitch + dy * 0.005, -0.15, 1.2);
        }
        return;
      }
      if (e.target !== cv) return;
      const r = cv.getBoundingClientRect();
      setHover(pick(e.clientX - r.left, e.clientY - r.top));
    });
    on<PointerEvent>(window, "pointerup", (e) => {
      const d = G.drag;
      G.drag = null;
      if (!d || d.moved || e.target !== cv) return;
      const r = cv.getBoundingClientRect();
      const n = pick(e.clientX - r.left, e.clientY - r.top);
      if (!n) return;
      if (n.kind === "link") select(n.id!);
      else toggleTag(n.label);
    });
    on(cv, "pointerleave", () => {
      if (!G.drag) setHover(null);
    });
    // Scroll to zoom, between half and five times the fitted size.
    on<WheelEvent>(
      cv,
      "wheel",
      (e) => {
        e.preventDefault();
        G.zoom = clamp(G.zoom * Math.exp(-e.deltaY * 0.0015), 0.5, 5);
      },
      { passive: false },
    );
    fig?.querySelectorAll<HTMLButtonElement>("[data-g]").forEach((b) => {
      if (b.dataset.g === "orbit") b.setAttribute("aria-pressed", String(G.auto));
      on(b, "click", () => {
        if (b.dataset.g === "orbit") {
          G.auto = !G.auto;
          b.setAttribute("aria-pressed", String(G.auto));
        } else if (b.dataset.g === "reset") {
          G.yaw = -0.6;
          G.pitch = 0.42;
          G.zoom = 1;
          G.alpha = Math.max(G.alpha, 0.3);
        } else if (b.dataset.g === "json") {
          const out = links.map(({ md: _md, order: _order, ...rest }) => rest);
          const blob = new Blob([JSON.stringify(out, null, 2)], { type: "application/json" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = `graphsociety-links-${new Date().toISOString().slice(0, 10)}.json`;
          document.body.append(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          toast(`Exported ${links.length} URLs`);
        }
      });
    });
    G.raf = requestAnimationFrame(loop);
  }

  // ── Tag row: one line, scrolled sideways by the wheel, its edges fading while more
  // chips lie past them.
  if (tagindex) {
    const fades = () => {
      const max = tagindex.scrollWidth - tagindex.clientWidth;
      tagindex.style.setProperty("--lk-fade-l", tagindex.scrollLeft > 1 ? "48px" : "0px");
      tagindex.style.setProperty("--lk-fade-r", tagindex.scrollLeft < max - 1 ? "48px" : "0px");
    };
    on<WheelEvent>(
      tagindex,
      "wheel",
      (e) => {
        if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        const max = tagindex.scrollWidth - tagindex.clientWidth;
        if (max <= 0) return;
        // A line or page of wheel travel, in pixels.
        const by =
          e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? tagindex.clientWidth : 1);
        e.preventDefault();
        tagindex.scrollLeft = clamp(tagindex.scrollLeft + by, 0, max);
      },
      { passive: false },
    );
    on(tagindex, "scroll", fades, { passive: true });
    const ro = new ResizeObserver(fades);
    ro.observe(tagindex);
    cleanups.push(() => ro.disconnect());
    fades();
  }

  // ── Events ──
  on<MouseEvent>(root, "click", (e) => {
    const t = e.target as Element;
    const pin = t.closest<HTMLElement>("[data-pin-id]");
    if (pin) {
      const id = pin.dataset.pinId!;
      setPin(id, !isPinned(id));
      specs
        .get(id)
        ?.querySelector<HTMLButtonElement>(".lk-pin-toggle")
        ?.focus({ preventScroll: true });
      return;
    }
    const tag = t.closest<HTMLElement>("[data-tag]");
    if (tag && root.contains(tag)) {
      e.preventDefault();
      toggleTag(tag.dataset.tag!, tag.closest<HTMLElement>(".lk-spec[data-id]")?.dataset.id);
      return;
    }
    if (t.closest("[data-clear]")) {
      state.tags.clear();
      arrange();
      return;
    }
    const v = t.closest<HTMLElement>(".lk-seg [data-view]");
    if (v) {
      view = v.dataset.view as View;
      try {
        localStorage.setItem(VIEW_KEY, view);
      } catch {
        // Storage blocked.
      }
      arrange();
      return;
    }
    const head = t.closest<HTMLElement>(".lk-group[data-fold] > .lk-day");
    if (head) {
      const box = head.parentElement!;
      setFold(box, !box.classList.contains("is-folded"));
      return;
    }
    if (t.closest("a, button, input, textarea, label")) return;
    const spec = t.closest<HTMLElement>(".lk-spec");
    if (spec) select(spec.dataset.id!, false);
  });
  // ── Hover glide ──
  // As in the explorer: one wash per group glides to whichever row is under the pointer (or
  // holds keyboard focus), instead of each row lighting up on its own.
  let glideHost: HTMLElement | null = null;
  const glideIn = (host: HTMLElement) => {
    let glide = host.querySelector<HTMLElement>(":scope > .lk-glide");
    if (!glide) {
      glide = el("div", "lk-glide");
      glide.setAttribute("aria-hidden", "true");
      host.append(glide);
    }
    return glide;
  };
  const glideTo = (host: HTMLElement, row: HTMLElement) => {
    const glide = glideIn(host);
    const showing = glide.classList.contains("on");
    // Coming in from outside, it appears on the row rather than sliding from where it left.
    if (!showing) glide.classList.add("jump");
    glide.style.transform = `translate3d(0, ${row.offsetTop}px, 0)`;
    glide.style.height = `${row.offsetHeight}px`;
    if (!showing) {
      void glide.offsetWidth;
      glide.classList.remove("jump");
      glide.classList.add("on");
    }
  };
  const glideOut = (host: HTMLElement | null) =>
    host?.querySelector(":scope > .lk-glide")?.classList.remove("on");
  const glideFollow = (target: EventTarget | null) => {
    const t = target instanceof Element ? target : null;
    const host = t?.closest<HTMLElement>(".lk-group-in") ?? null;
    if (host !== glideHost) {
      glideOut(glideHost);
      glideHost = host;
    }
    const row = t?.closest<HTMLElement>(".lk-spec:not(.lk-ghost)");
    // Between rows it holds on the last one.
    if (host && row && host.contains(row)) glideTo(host, row);
  };
  on<PointerEvent>(list, "pointermove", (e) => {
    if (dragging || e.pointerType === "touch") return;
    glideFollow(e.target);
  });
  on<PointerEvent>(list, "pointerout", (e) => {
    if (!glideHost) return;
    const to = e.relatedTarget as Node | null;
    if (!to || !glideHost.contains(to)) {
      glideOut(glideHost);
      glideHost = null;
    }
  });
  on<FocusEvent>(list, "focusin", (e) => {
    const t = e.target as Element;
    if (t.matches(":focus-visible")) glideFollow(t);
  });
  on(list, "focusout", () => {
    if (glideHost && !glideHost.matches(":hover")) {
      glideOut(glideHost);
      glideHost = null;
    }
  });

  on<MouseEvent>(list, "mouseover", (e) => {
    const s = (e.target as Element).closest<HTMLElement>(".lk-spec");
    const n = s ? (G.map.get(`l:${s.dataset.id}`) ?? null) : null;
    if (n !== G.hover && !G.drag) {
      G.hover = n;
      if (cv) cv.style.cursor = "grab";
    }
  });
  on(list, "mouseleave", () => {
    if (!G.drag) G.hover = null;
  });
  if (search)
    on(search, "input", () => {
      state.q = search.value;
      arrange();
    });
  on<KeyboardEvent>(document, "keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isTyping(e.target)) {
      if (e.key === "Escape" && e.target === search && search) {
        search.value = "";
        state.q = "";
        arrange();
        search.blur();
      }
      return;
    }
    if (document.querySelector(".search.active, .gs-clr.is-open, #gs-clearance:not([hidden])"))
      return;
    if (e.key === "Escape" && state.selected) {
      // Release the selection: the camera eases back out to the whole network.
      state.selected = null;
      renderSimilar();
      specs.forEach((sp) => sp.classList.remove("is-sel"));
      history.replaceState(history.state, "", location.pathname + location.search);
    } else if (e.key === "/" && search) {
      e.preventDefault();
      search.focus();
    } else if (e.key === "j" || e.key === "ArrowDown") {
      if (e.key === "ArrowDown" && !(e.target as Element).closest?.(".lk-spec")) return;
      e.preventDefault();
      step(1);
    } else if (e.key === "k" || e.key === "ArrowUp") {
      if (e.key === "ArrowUp" && !(e.target as Element).closest?.(".lk-spec")) return;
      e.preventDefault();
      step(-1);
    } else if (e.key === "Enter" || e.key === "o") {
      // Let Enter activate focused anchors natively (and reach the visit handler).
      if (e.key === "Enter" && (e.target as Element).closest?.("a, button")) return;
      const spec = (e.target as Element).closest?.(".lk-spec") as HTMLElement | null;
      if (spec) {
        e.preventDefault();
        if (e.key === "o") {
          const link = byId.get(spec.dataset.id!);
          if (link) {
            recordVisit(link.url);
            window.open(link.url, "_blank", "noopener");
          }
        } else select(spec.dataset.id!, false);
      }
    }
  });

  // ── First paint ──
  arrange();
  const fromHash = () => {
    const m = decodeURIComponent(location.hash.slice(1)).match(/^l-([0-9a-f]{7})$/);
    if (m && byId.has(m[1]!)) {
      select(m[1]!, true, false);
      return true;
    }
    return false;
  };
  on(window, "hashchange", fromHash);
  fromHash();
  requestAnimationFrame(() => root.classList.add("is-ready"));
  // The entrance runs 0.55s after up to 0.4s of stagger.
  const settleT = setTimeout(() => root.classList.add("is-settled"), 1000);

  return () => {
    cleanups.forEach((fn) => fn());
    clearTimeout(toastT);
    clearTimeout(settleT);
    toastEl.remove();
    root.classList.remove("is-ready", "is-settled");
  };
}

document.addEventListener("nav", () => {
  document.querySelectorAll<HTMLElement>("[data-gs-links]").forEach((root) => {
    const cleanup = mount(root);
    window.addCleanup?.(cleanup);
  });
});
