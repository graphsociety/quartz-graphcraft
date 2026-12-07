// `view: skills` — the skill tree as an engraved botanical plate (see src/skills.ts). One
// canvas draws two projections of the same tree and morphs between them: a 2D elevation on
// graph paper, and a 3D model in the round whose shoots step around their parent by the
// golden angle. Every skill is a strand that runs from the ground up through each limb under
// it, so a limb is exactly as thick as the skills it carries and the trunk thickest of all.
// Red is construction only: the axis, crown radii, ground rings, and the path from the
// ground to whatever is pointed at. Everything from the JSON goes into the DOM as text.
// Wired per mount on `nav`; everything it starts is torn down through window.addCleanup.

type Declared = "mastered" | "learning" | "locked";
type Status = "mastered" | "learning" | "reach" | "locked";

type RawNode = {
  id: string;
  name: string;
  glyph?: string;
  code?: string;
  cost?: number;
  summary?: string;
  status?: Declared;
  progress?: number;
  note?: string;
  requires?: string[];
  leader?: boolean;
  capstone?: boolean;
  children?: RawNode[];
};
type Meta = { title?: string; ref?: string; points?: number; motto?: string };
type RawTree = { meta?: Meta; trunk: RawNode; roots?: RawNode[] };
type V3 = [number, number, number];

type SNode = {
  raw: RawNode;
  id: string;
  parent: SNode | null;
  children: SNode[];
  depth: number;
  below: boolean; // a root: a foundation, drawn under the ground line
  domain: SNode | null;
  code: string;
  stem: boolean; // on the leader's central stem
  leaves: number;
  height: number;
  subtree: SNode[]; // itself and every descendant: the strands its limb carries
  requires: SNode[];
  dependents: SNode[];
  a2: number; // 2D: angle from the vertical
  az: number; // 3D: azimuth its shoots step around from
  p2: V3;
  p3: V3;
  dir3: V3;
  // Per frame
  p: V3;
  tan: V3;
  sx: number;
  sy: number;
  sz: number;
  ss: number;
  r: number;
  pop: number;
  order: SNode[]; // strands across its incoming limb, in screen order
  wEnd: number;
  edge: Edge | null;
  status: Status;
};

type Edge = {
  node: SNode;
  kind: "trunk" | "limb" | "root";
  pts: number[]; // screen x, y per sample
  nrm: number[]; // screen unit normal per sample
  z: number;
  c0: number;
  w0: number;
  w1: number;
  grow: number;
};

type Model = {
  tree: RawTree;
  nodes: SNode[];
  above: SNode[];
  byId: Map<string, SNode>;
  trunk: SNode;
  roots: SNode[];
  top: number;
};

type Pulse = { skill: SNode; path: SNode[]; u: number; speed: number; fade: number };
type Accession = { node: SNode; path: SNode[]; start: number };

// ── Geometry ─────────────────────────────────────────────────────────────────

const TRUNK_H = 150;
const PIVOT: V3 = [0, 360, 0];
const FOCAL = 1700;
const GOLD = Math.PI * (3 - Math.sqrt(5)); // 137.5°, the angle between successive shoots
const SPAN = 1.62; // the crown's half-width in 2D, radians from the vertical
const SAMPLES = 18;
const UP: V3 = [0, 1, 0];
const DOWN: V3 = [0, -1, 0];
const ORIGIN: V3 = [0, 0, 0];

const step = (d: number) => 210 * Math.pow(0.8, d - 1);
const reach2 = (d: number) => {
  let r = 0;
  for (let k = 1; k <= d; k++) r += step(k);
  return r;
};
const rootStep = (d: number) => (d === 1 ? 86 : 62);
const rootReach = (d: number) => 86 + (d - 1) * 62;
/** World width of a bundle of n strands. */
const bundle = (n: number) => 3.4 * Math.sqrt(n) + 1;

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const mix = (a: V3, b: V3, t: number): V3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const len3 = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: V3): V3 => {
  const l = len3(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
/** A unit vector perpendicular to u, turned psi around it. */
const around = (u: V3, psi: number): V3 => {
  const e1 = unit(cross(u, Math.abs(u[1]) < 0.9 ? UP : [1, 0, 0]));
  const e2 = cross(u, e1);
  return add(mul(e1, Math.cos(psi)), mul(e2, Math.sin(psi)));
};
const bezier = (p0: V3, p1: V3, p2: V3, p3: V3, t: number): V3 => {
  const s = 1 - t;
  const a = s * s * s;
  const b = 3 * s * s * t;
  const c = 3 * s * t * t;
  const d = t * t * t;
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
    a * p0[2] + b * p1[2] + c * p2[2] + d * p3[2],
  ];
};

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

// ── Model ────────────────────────────────────────────────────────────────────

const isRaw = (value: unknown): value is RawNode =>
  !!value &&
  typeof value === "object" &&
  typeof (value as RawNode).id === "string" &&
  typeof (value as RawNode).name === "string";

/** Same rules as the build (src/skills.ts): a trunk node, every node named, ids unique. */
function validate(value: unknown): RawTree | string {
  const tree = value as RawTree;
  if (!tree || typeof tree !== "object" || !isRaw(tree.trunk))
    return "Expected an object with a `trunk` node; every node needs an `id` and a `name`.";
  const seen = new Set<string>();
  const dupes = new Set<string>();
  const walk = (n: RawNode): void => {
    if (seen.has(n.id)) dupes.add(n.id);
    seen.add(n.id);
    (n.children ?? []).forEach((c) => isRaw(c) && walk(c));
  };
  walk(tree.trunk);
  (tree.roots ?? []).forEach((r) => isRaw(r) && walk(r));
  return dupes.size ? `Duplicate ids: ${[...dupes].join(", ")}.` : tree;
}

const abbreviate = (name: string) =>
  name
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 2)
    .toUpperCase() || "XX";

function buildModel(tree: RawTree): Model {
  const nodes: SNode[] = [];
  const byId = new Map<string, SNode>();
  const make = (
    raw: RawNode,
    parent: SNode | null,
    depth: number,
    below: boolean,
    code: string,
  ): SNode => {
    const node: SNode = {
      raw,
      id: raw.id,
      parent,
      children: [],
      depth,
      below,
      domain: null,
      code,
      stem: false,
      leaves: 0,
      height: 0,
      subtree: [],
      requires: [],
      dependents: [],
      a2: 0,
      az: 0,
      p2: [0, 0, 0],
      p3: [0, 0, 0],
      dir3: UP,
      p: [0, 0, 0],
      tan: UP,
      sx: 0,
      sy: 0,
      sz: 0,
      ss: 1,
      r: 0,
      pop: 1,
      order: [],
      wEnd: 0,
      edge: null,
      status: "locked",
    };
    nodes.push(node);
    byId.set(raw.id, node);
    (raw.children ?? []).filter(isRaw).forEach((c, i) => {
      const isDomain = depth === 0 && !below;
      const child = make(
        c,
        node,
        depth + 1,
        below,
        isDomain ? (c.code ?? abbreviate(c.name)) : `${code}.${i + 1}`,
      );
      node.children.push(child);
    });
    return node;
  };

  const trunk = make(tree.trunk, null, 0, false, "T");
  const roots = (tree.roots ?? [])
    .filter(isRaw)
    .map((r, i) => make(r, null, 1, true, `R.${i + 1}`));

  for (const n of nodes) n.domain = n.below ? null : n.depth === 1 ? n : (n.parent?.domain ?? null);
  for (const n of nodes) {
    n.requires = (n.raw.requires ?? [])
      .map((id) => byId.get(id))
      .filter((r): r is SNode => !!r && r !== n);
    n.requires.forEach((r) => r.dependents.push(n));
  }
  const size = (n: SNode) => {
    n.subtree = [n];
    n.leaves = n.children.length ? 0 : 1;
    n.height = 0;
    for (const c of n.children) {
      size(c);
      n.subtree.push(...c.subtree);
      n.leaves += c.leaves;
      n.height = Math.max(n.height, c.height + 1);
    }
  };
  size(trunk);
  roots.forEach(size);

  // The leader limb is the central stem: it carries on up the axis through the child that
  // is itself marked leader, holds the capstone, or reaches highest.
  let stem: SNode | undefined = trunk.children.find((c) => c.raw.leader);
  while (stem) {
    stem.stem = true;
    const kids: SNode[] = stem.children;
    stem =
      kids.find((c) => c.raw.leader) ??
      kids.find((c) => c.subtree.some((s) => s.raw.capstone)) ??
      [...kids].sort((a, b) => b.height - a.height)[0];
  }

  layout2D(trunk, roots);
  layout3D(trunk, roots);
  const above = nodes.filter((n) => !n.below);
  const top = Math.max(...above.map((n) => Math.max(n.p2[1], n.p3[1])));
  return { tree, nodes, above, byId, trunk, roots, top };
}

function partition(list: SNode[], a0: number, a1: number) {
  const total = list.reduce((s, k) => s + k.leaves, 0) || 1;
  let a = a0;
  for (const k of list) {
    const w = ((a1 - a0) * k.leaves) / total;
    k.a2 = a + w / 2;
    fan(k, a, a + w);
    a += w;
  }
}

/** Shares a node's wedge of the crown among its children by the leaves each carries. */
function fan(n: SNode, a0: number, a1: number) {
  const kids = n.children;
  if (!kids.length) return;
  const stemKid = kids.find((k) => k.stem);
  if (!stemKid) return partition(kids, a0, a1);
  // The stem holds the middle; the other limbs are balanced to either side of it.
  const mid = n.depth === 0 ? 0 : n.a2;
  const half = ((a1 - a0) / 2) * Math.max(0.12, stemKid.leaves / n.leaves);
  stemKid.a2 = mid;
  fan(stemKid, mid - half, mid + half);
  const left: SNode[] = [];
  const right: SNode[] = [];
  let wl = 0;
  let wr = 0;
  for (const k of kids.filter((k) => k !== stemKid).sort((a, b) => b.leaves - a.leaves)) {
    if (wl <= wr) {
      left.push(k);
      wl += k.leaves;
    } else {
      right.push(k);
      wr += k.leaves;
    }
  }
  partition(left, a0, mid - half);
  partition(right.reverse(), mid + half, a1);
}

function layout2D(trunk: SNode, roots: SNode[]) {
  trunk.p2 = [0, TRUNK_H, 0];
  fan(trunk, -SPAN, SPAN);
  for (const n of trunk.subtree) {
    if (n === trunk) continue;
    // Each ring of the crown is drawn a little toward the vertical: limbs curl to the light.
    const a = n.a2 * (1 - 0.06 * (n.depth - 1));
    const r = reach2(n.depth);
    n.p2 = [r * Math.sin(a), TRUNK_H + r * Math.cos(a), 0];
  }
  const roomy = (list: SNode[], a0: number, a1: number) => {
    const total = list.reduce((s, k) => s + k.leaves, 0) || 1;
    let a = a0;
    for (const k of list) {
      const w = ((a1 - a0) * k.leaves) / total;
      k.a2 = a + w / 2;
      const r = rootReach(k.depth);
      k.p2 = [r * Math.sin(k.a2), r * Math.cos(k.a2), 0];
      roomy(k.children, a, a + w);
      a += w;
    }
  };
  roomy(roots, Math.PI - 1.15, Math.PI + 1.15);
}

function layout3D(trunk: SNode, roots: SNode[]) {
  trunk.p3 = [0, TRUNK_H, 0];
  trunk.dir3 = UP;
  const place = (n: SNode) => {
    let side = 0;
    n.children.forEach((c, k) => {
      if (c.stem) {
        c.dir3 = n.dir3;
        c.az = n.az;
      } else if (n.depth === 0) {
        const az = side++ * GOLD;
        const tilt = clamp(Math.abs(c.a2), 0.55, 1.2);
        c.dir3 = [Math.sin(tilt) * Math.cos(az), Math.cos(tilt), Math.sin(tilt) * Math.sin(az)];
        c.az = az;
      } else {
        const psi = n.az + (k + 1) * GOLD;
        const beta = n.stem ? 0.9 : 0.6;
        const out = unit(
          add(mul(n.dir3, Math.cos(beta)), mul(around(n.dir3, psi), Math.sin(beta))),
        );
        c.dir3 = unit(mix(out, UP, 0.2));
        c.az = psi;
      }
      c.p3 = add(n.p3, mul(c.dir3, step(c.depth) * 1.3));
      place(c);
    });
  };
  place(trunk);
  const placeRoot = (n: SNode) =>
    n.children.forEach((c, k) => {
      const psi = n.az + (k + 1) * GOLD;
      const out = unit(add(mul(n.dir3, Math.cos(0.55)), mul(around(n.dir3, psi), Math.sin(0.55))));
      c.dir3 = unit(mix(out, DOWN, 0.1));
      c.az = psi;
      c.p3 = add(n.p3, mul(c.dir3, rootStep(c.depth)));
      placeRoot(c);
    });
  roots.forEach((r, i) => {
    const az = i * GOLD + 0.5;
    r.dir3 = [Math.sin(0.95) * Math.cos(az), -Math.cos(0.95), Math.sin(0.95) * Math.sin(az)];
    r.az = az;
    r.p3 = mul(r.dir3, rootStep(1));
    placeRoot(r);
  });
}

// ── Mount ────────────────────────────────────────────────────────────────────

const SVG_NS = "http://www.w3.org/2000/svg";
const SERIF = `"Cormorant Garamond", "Cormorant", Garamond, serif`;
const SANS = `"DM Sans", "Helvetica Neue", Arial, sans-serif`;
const MONO = `"IBM Plex Mono", ui-monospace, monospace`;

const STATUS_LABEL: Record<Status, string> = {
  mastered: "Accessioned",
  learning: "Learning",
  reach: "Within reach",
  locked: "Not yet",
};

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const button = (className: string, text: string, label?: string) => {
  const b = el("button", className, text);
  b.type = "button";
  if (label) b.setAttribute("aria-label", label);
  return b;
};

const store = {
  get<T>(key: string): T | null {
    try {
      const v = localStorage.getItem(key);
      return v ? (JSON.parse(v) as T) : null;
    } catch {
      return null;
    }
  },
  set(key: string, value: unknown) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Private mode or full storage: progress lasts for this visit only.
    }
  },
};

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};
const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "skill";

function mount(root: HTMLElement): () => void {
  const source = root.querySelector<HTMLScriptElement>(
    "script#tree-data, script[type='application/json']",
  );
  if (!source) return () => {};
  const sourceText = source.textContent ?? "";
  let sourceTree: RawTree;
  try {
    const checked = validate(JSON.parse(sourceText));
    if (typeof checked === "string") throw new Error(checked);
    sourceTree = checked;
  } catch (error) {
    root.append(el("p", "gs-skills-error", `skill-tree: ${(error as Error).message}`));
    return () => {};
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pageRoot = root.dataset.root ?? "/";
  const key = `gs-skills:${sourceTree.meta?.ref ?? location.pathname}`;
  const sourceHash = hash(sourceText);
  const draft = store.get<{ source: string; tree: RawTree }>(`${key}:draft`);
  let tree: RawTree =
    draft && draft.source === sourceHash && typeof validate(draft.tree) !== "string"
      ? draft.tree
      : (JSON.parse(sourceText) as RawTree);
  let accessioned = new Set<string>(store.get<string[]>(`${key}:accessioned`) ?? []);
  let model = buildModel(tree);

  // ── Chrome ──
  const plate = el("div", "sk-plate");
  plate.tabIndex = -1;
  const canvas = el("canvas", "sk-canvas");
  canvas.setAttribute("role", "img");
  const ctx = canvas.getContext("2d")!;

  const bar = el("header", "sk-bar");
  const refLabel = el("span", "sk-ref");
  const searchBox = el("div", "sk-search");
  const search = el("input", "sk-search-input");
  search.type = "search";
  search.placeholder = "Search skills";
  search.setAttribute("aria-label", "Search skills");
  search.setAttribute("autocomplete", "off");
  search.setAttribute("spellcheck", "false");
  const searchKey = el("kbd", "sk-kbd", "/");
  const results = el("ol", "sk-results");
  results.setAttribute("role", "listbox");
  results.hidden = true;
  searchBox.append(search, searchKey, results);

  const tools = el("div", "sk-tools");
  const seg = el("div", "sk-seg");
  seg.setAttribute("role", "group");
  seg.setAttribute("aria-label", "Projection");
  const b2 = button("sk-btn", "2D", "Elevation (2)");
  const b3 = button("sk-btn", "3D", "In the round (3)");
  seg.append(b2, b3);
  const bFit = button("sk-btn", "Fit", "Fit the tree (F)");
  const bJson = button("sk-btn", "JSON", "Edit the tree as JSON");
  const bReset = button("sk-btn", "Reset", "Clear progress saved in this browser");
  const bTheme = button("sk-btn sk-icon", "", "Switch light and dark");
  bTheme.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.5"/><path d="M12 4.5a7.5 7.5 0 0 1 0 15z" fill="currentColor"/></svg>`;
  const bFull = button("sk-btn sk-icon", "", "Full screen");
  bFull.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>`;
  tools.append(seg, bFit, bJson, bReset);
  if (!root.classList.contains("gs-skills-fullscreen")) tools.append(bTheme);
  tools.append(bFull);
  bar.append(refLabel, searchBox, tools);

  const panel = el("aside", "sk-panel");
  panel.hidden = true;
  panel.setAttribute("aria-live", "polite");

  const foot = el("footer", "sk-foot");
  const legend = el("ul", "sk-legend");
  for (const [cls, label] of [
    ["is-mastered", "Accessioned"],
    ["is-learning", "Learning"],
    ["is-reach", "Within reach"],
    ["is-locked", "Not yet"],
  ] as const) {
    const li = el("li", cls);
    li.append(el("i"), document.createTextNode(label));
    legend.append(li);
  }
  const motto = el("p", "sk-motto");
  const readout = el("p", "sk-readout");
  foot.append(legend, motto, readout);

  const hint = el("p", "sk-hint", "Drag to orbit · shift-drag to pan · scroll to zoom");
  const panHint = el("p", "sk-pan-hint");
  panHint.append(el("kbd", "", "Shift+click"), document.createTextNode(" to pan"));
  const live = el("p", "sk-live");
  live.setAttribute("aria-live", "polite");

  const dialog = el("dialog", "sk-json");
  const dialogForm = el("form", "sk-json-form");
  dialogForm.method = "dialog";
  const dialogHead = el("header", "sk-json-head");
  dialogHead.append(el("span", "sk-k", "skill-tree.json"));
  const dialogClose = button("sk-x", "×", "Close");
  dialogHead.append(dialogClose);
  const dialogNote = el(
    "p",
    "sk-json-note",
    "Paste a tree and Apply it, or Download this one — progress included — and paste it into the ```json skill-tree fence in content/skill-tree.md.",
  );
  const textarea = el("textarea", "sk-json-text");
  textarea.spellcheck = false;
  textarea.setAttribute("aria-label", "Tree JSON");
  const dialogError = el("p", "sk-json-error");
  const dialogActions = el("div", "sk-json-actions");
  const jApply = button("sk-btn is-solid", "Apply");
  const jDownload = button("sk-btn", "Download");
  const jCopy = button("sk-btn", "Copy");
  const jRevert = button("sk-btn", "Revert to page");
  dialogActions.append(jApply, jDownload, jCopy, jRevert);
  dialogForm.append(dialogHead, dialogNote, textarea, dialogError, dialogActions);
  dialog.append(dialogForm);

  plate.append(canvas, bar, panel, foot, hint, panHint, live, dialog);
  root.append(plate);
  root.classList.add("is-ready");

  // ── State ──
  const view = { t: 1, target: 1, yaw: 0.62, pitch: 0.33, zoom: 1, ox: 0, oy: 0 };
  let W = 0;
  let H = 0;
  let dpr = 1;
  let colors = { fg: "#1b1b1a", bg: "#f3f1ec", muted: "#6e6c67", line: "#d3cfc6", red: "#b0412e" };
  let hover: SNode | null = null;
  let selected: SNode | null = null;
  let editing = false;
  let lastTouch = -Infinity;
  let growStart = reduced ? -Infinity : NaN; // starts when the plate is first seen
  let tween: {
    from: [number, number, number];
    to: [number, number, number];
    start: number;
    dur: number;
  } | null = null;
  let morph: { from: number; start: number; dur: number } | null = null;
  let pulses: Pulse[] = [];
  let accession: Accession | null = null;
  const bursts: { node: SNode; start: number }[] = [];
  let visible = true;
  let raf = 0;
  let dirty = true;
  let now = performance.now() / 1000;
  let trunkEdge: Edge | null = null;
  let edges: Edge[] = [];

  const readColors = () => {
    const cs = getComputedStyle(plate);
    const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
    colors = {
      fg: v("--sk-fg", colors.fg),
      bg: v("--sk-bg", colors.bg),
      muted: v("--sk-muted", colors.muted),
      line: v("--sk-line", colors.line),
      red: v("--sk-red", colors.red),
    };
    dirty = true;
  };

  // ── Status ──
  const owned = (n: SNode) =>
    n.raw.status === "mastered" || n.raw.status === "learning" || accessioned.has(n.id);
  const refreshStatus = () => {
    for (const n of model.nodes) {
      if (accessioned.has(n.id) || n.raw.status === "mastered") n.status = "mastered";
      else if (n.raw.status === "learning") n.status = "learning";
      else if ((!n.parent || owned(n.parent)) && n.requires.every(owned)) n.status = "reach";
      else n.status = "locked";
    }
    dirty = true;
  };
  const spent = () =>
    [...accessioned].reduce((s, id) => {
      const n = model.byId.get(id);
      return (
        s +
        (n && n.raw.status !== "mastered" && n.raw.status !== "learning" ? (n.raw.cost ?? 1) : 0)
      );
    }, 0);
  const points = () => (tree.meta?.points ?? 0) - spent();
  const chain = (n: SNode) => {
    const list: SNode[] = [];
    for (let c: SNode | null = n; c; c = c.parent) list.unshift(c);
    return list;
  };
  const unlocks = (n: SNode) => [...new Set([...n.children, ...n.dependents])];

  // ── Projection ──
  const proj = (p: V3, out?: { x: number; y: number; z: number; s: number }) => {
    const e = easeInOut(view.t);
    const yaw = view.yaw * e;
    const pitch = view.pitch * e;
    const qx = p[0] - PIVOT[0];
    const qy = p[1] - PIVOT[1];
    const qz = p[2] - PIVOT[2];
    const x1 = qx * Math.cos(yaw) + qz * Math.sin(yaw);
    const z1 = -qx * Math.sin(yaw) + qz * Math.cos(yaw);
    const y2 = qy * Math.cos(pitch) - z1 * Math.sin(pitch);
    const z2 = qy * Math.sin(pitch) + z1 * Math.cos(pitch);
    const s = 1 / Math.max(0.3, 1 - (z2 * e) / FOCAL);
    const o = out ?? { x: 0, y: 0, z: 0, s: 1 };
    o.x = view.ox + view.zoom * x1 * s;
    o.y = view.oy - view.zoom * y2 * s;
    o.z = z2;
    o.s = s;
    return o;
  };
  /** Screen offset of p from the pivot at zoom 1, for framing. */
  const rel = (p: V3) => {
    const o = proj(p);
    return [(o.x - view.ox) / view.zoom, (o.y - view.oy) / view.zoom] as const;
  };

  const freeArea = () => {
    const pr = panel.hidden ? null : panel.getBoundingClientRect();
    const plateR = plate.getBoundingClientRect();
    const x0 = 0;
    let x1 = W;
    const y0 = 56;
    let y1 = H - 44;
    if (pr) {
      if (pr.width < W * 0.7) x1 = pr.left - plateR.left - 8;
      else y1 = pr.top - plateR.top - 8;
    }
    return { x0, x1, y0, y1 };
  };

  /** zoom and offset that frame the whole tree at projection t. */
  const fitFor = (t: number): [number, number, number] => {
    const saved = view.t;
    view.t = t;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    const pos = (n: SNode) => mix(n.p2, n.p3, easeInOut(t));
    for (const n of model.nodes) {
      const [x, y] = rel(pos(n));
      minX = Math.min(minX, x - 40);
      maxX = Math.max(maxX, x + 40);
      minY = Math.min(minY, y - 30);
      maxY = Math.max(maxY, y + 30);
    }
    view.t = saved;
    const a = freeArea();
    const zoom = clamp(
      Math.min((a.x1 - a.x0) / (maxX - minX), (a.y1 - a.y0) / (maxY - minY)) * 0.94,
      0.15,
      8,
    );
    return [
      zoom,
      (a.x0 + a.x1) / 2 - zoom * ((minX + maxX) / 2),
      (a.y0 + a.y1) / 2 - zoom * ((minY + maxY) / 2),
    ];
  };
  const animateTo = (to: [number, number, number], dur = 0.7) => {
    if (reduced) {
      [view.zoom, view.ox, view.oy] = to;
      tween = null;
    } else tween = { from: [view.zoom, view.ox, view.oy], to, start: now, dur };
    dirty = true;
  };
  const fit = (dur = 0.7) => animateTo(fitFor(view.target), dur);
  /** Moves the view so n sits in the middle of the free area, at the given zoom. */
  const focus = (n: SNode, zoom = view.zoom) => {
    // Framed for the projection the view is heading to, not the frame last drawn.
    const saved = view.t;
    view.t = view.target;
    const [x, y] = rel(mix(n.p2, n.p3, easeInOut(view.target)));
    view.t = saved;
    const a = freeArea();
    animateTo([zoom, (a.x0 + a.x1) / 2 - zoom * x, (a.y0 + a.y1) / 2 - zoom * y]);
  };
  const setMode = (target: 0 | 1) => {
    if (view.target === target) return;
    view.target = target;
    b2.setAttribute("aria-pressed", String(target === 0));
    b3.setAttribute("aria-pressed", String(target === 1));
    hint.textContent =
      target === 1
        ? "Drag to orbit · shift-drag to pan · scroll to zoom"
        : "Drag to pan · scroll to zoom · double-click a skill to zoom to it";
    const to = fitFor(target);
    if (reduced) {
      view.t = target;
      animateTo(to);
    } else {
      morph = { from: view.t, start: now, dur: 1.15 };
      animateTo(to, 1.15);
    }
    plate.classList.toggle("is-2d", target === 0);
  };

  // ── Frame ──
  const growOf = (n: SNode, g: number) => {
    if (!isFinite(g)) return 1;
    const birth = n.below ? 0.3 + n.depth * 0.32 : n.depth === 0 ? 0 : 0.55 + (n.depth - 1) * 0.34;
    return clamp((g - birth) / (n.depth === 0 ? 0.6 : 0.5));
  };
  const popOf = (n: SNode, g: number) => {
    if (!isFinite(g)) return 1;
    const birth = n.below ? 0.3 + n.depth * 0.32 : n.depth === 0 ? 0 : 0.55 + (n.depth - 1) * 0.34;
    const t = clamp((g - birth - (n.depth === 0 ? 0.45 : 0.35)) / 0.35);
    return t <= 0 ? 0 : easeOutBack(t);
  };

  const controls = (n: SNode, from: V3, u0: V3, kind: Edge["kind"]): [V3, V3, V3, V3] => {
    const d = sub(n.p, from);
    const L = len3(d) || 1;
    const dn = mul(d, 1 / L);
    if (kind === "trunk" || n.stem) {
      n.tan = dn;
      return [from, add(from, mul(d, 1 / 3)), add(from, mul(d, 2 / 3)), n.p];
    }
    const light = kind === "root" ? DOWN : UP;
    const out = unit(mix(u0, dn, 0.4));
    const arrive = unit(mix(dn, light, kind === "root" ? 0.3 : 0.55));
    n.tan = arrive;
    return [from, add(from, mul(out, L * 0.4)), sub(n.p, mul(arrive, L * 0.38)), n.p];
  };

  const scratch = { x: 0, y: 0, z: 0, s: 1 };
  const makeEdge = (n: SNode, from: V3, u0: V3, kind: Edge["kind"], grow: number): Edge => {
    const [c0, c1, c2, c3] = controls(n, from, u0, kind);
    const pts: number[] = [];
    let z = 0;
    for (let k = 0; k < SAMPLES; k++) {
      const o = proj(bezier(c0, c1, c2, c3, k / (SAMPLES - 1)), scratch);
      pts.push(o.x, o.y);
      z += o.z;
    }
    const nrm: number[] = [];
    for (let k = 0; k < SAMPLES; k++) {
      const a = Math.max(0, k - 1);
      const b = Math.min(SAMPLES - 1, k + 1);
      const tx = pts[2 * b]! - pts[2 * a]!;
      const ty = pts[2 * b + 1]! - pts[2 * a + 1]!;
      const l = Math.hypot(tx, ty) || 1;
      nrm.push(-ty / l, tx / l);
    }
    const edge: Edge = { node: n, kind, pts, nrm, z: z / SAMPLES, c0: 0, w0: 0, w1: 0, grow };
    n.edge = edge;
    return edge;
  };

  /** Where strand offset `off` (px from the limb's centre line) crosses the edge at t. */
  const along = (e: Edge, t: number, off: number): [number, number] => {
    const f = clamp(t) * (SAMPLES - 1);
    const k = Math.min(SAMPLES - 2, Math.floor(f));
    const r = f - k;
    const x = e.pts[2 * k]! + (e.pts[2 * k + 2]! - e.pts[2 * k]!) * r;
    const y = e.pts[2 * k + 1]! + (e.pts[2 * k + 3]! - e.pts[2 * k + 1]!) * r;
    const nx = e.nrm[2 * k]! + (e.nrm[2 * k + 2]! - e.nrm[2 * k]!) * r;
    const ny = e.nrm[2 * k + 1]! + (e.nrm[2 * k + 3]! - e.nrm[2 * k + 1]!) * r;
    return [x + nx * off, y + ny * off];
  };
  const widthAt = (e: Edge, t: number) =>
    e.kind === "trunk" ? e.w0 * (1 + 1.7 * Math.pow(1 - t, 4)) : e.w0 + (e.w1 - e.w0) * smooth(t);
  const centreAt = (e: Edge, t: number) => (e.kind === "trunk" ? 0 : e.c0 * (1 - smooth(t)));
  const strandOff = (e: Edge, i: number, t: number) =>
    centreAt(e, t) + ((i + 0.5) / e.node.order.length - 0.5) * widthAt(e, t);

  const orderOf = (n: SNode): SNode[] => {
    if (!n.children.length || !n.edge) return (n.order = [n]);
    const k = SAMPLES - 1;
    const nx = n.edge.nrm[2 * k]!;
    const ny = n.edge.nrm[2 * k + 1]!;
    const sides = n.children
      .map((c) => ({ c, s: (c.sx - n.sx) * nx + (c.sy - n.sy) * ny }))
      .sort((a, b) => a.s - b.s);
    const left = sides.filter((x) => x.s < 0).flatMap((x) => orderOf(x.c));
    const right = sides.filter((x) => x.s >= 0).flatMap((x) => orderOf(x.c));
    return (n.order = [...left, n, ...right]);
  };

  const frame = () => {
    const e = easeInOut(view.t);
    const g = isNaN(growStart) ? 0 : now - growStart;
    for (const n of model.nodes) {
      n.p = mix(n.p2, n.p3, e);
      const o = proj(n.p, scratch);
      n.sx = o.x;
      n.sy = o.y;
      n.sz = o.z;
      n.ss = o.s;
      const base = n.depth === 0 ? 15 : n.raw.capstone ? 12 : n.depth === 1 && !n.below ? 11 : 7.5;
      n.r = clamp(base * Math.sqrt(view.zoom * o.s), base * 0.55, base * 2);
      n.pop = popOf(n, g);
    }
    const trunk = model.trunk;
    trunkEdge = makeEdge(trunk, ORIGIN, UP, "trunk", growOf(trunk, g));
    edges = [];
    for (const n of model.above) {
      if (n === trunk) continue;
      edges.push(makeEdge(n, n.parent!.p, n.parent!.tan, "limb", growOf(n, g)));
    }
    const rootEdges: Edge[] = [];
    for (const n of model.nodes) {
      if (!n.below) continue;
      rootEdges.push(
        makeEdge(
          n,
          n.parent ? n.parent.p : ORIGIN,
          n.parent ? n.parent.tan : DOWN,
          "root",
          growOf(n, g),
        ),
      );
    }
    orderOf(trunk);
    trunkEdge.w0 = trunkEdge.w1 = bundle(trunk.order.length) * view.zoom * trunk.ss;
    trunk.wEnd = trunkEdge.w0;
    for (const n of model.above) {
      if (n === trunk || !n.edge) continue;
      const p = n.parent!;
      const nP = p.order.length;
      const slot = p.wEnd / nP;
      const a = p.order.indexOf(n.order[0]!);
      const nC = n.order.length;
      n.edge.c0 = (a + nC / 2 - nP / 2) * slot;
      // A limb leaves its parent at its own width, so forks overlap like real ones.
      n.edge.w0 = Math.min(p.wEnd, bundle(nC) * view.zoom * p.ss) * 0.9;
      n.edge.w1 = bundle(nC) * view.zoom * n.ss * 0.82;
      n.wEnd = n.edge.w1;
    }
    return rootEdges;
  };

  // ── Drawing ──
  const setFont = (font: string, spacing = "0px") => {
    ctx.font = font;
    (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = spacing;
  };
  const strokePolyline = (pts: [number, number][]) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  };
  const worldLine = (a: V3, b: V3) => {
    const p = proj(a);
    const q = proj(b);
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(q.x, q.y);
  };

  const drawPaper = (alpha: number) => {
    if (alpha <= 0.01) return;
    // Graph paper in world units: 25 to the minor square, 125 to the major.
    const z = view.zoom;
    const x0 = (0 - view.ox) / z + PIVOT[0];
    const x1 = (W - view.ox) / z + PIVOT[0];
    const y1 = (view.oy - 0) / z + PIVOT[1];
    const y0 = (view.oy - H) / z + PIVOT[1];
    const sx = (wx: number) => view.ox + (wx - PIVOT[0]) * z;
    const sy = (wy: number) => view.oy - (wy - PIVOT[1]) * z;
    for (const [unit, a] of [
      [25, 0.05],
      [125, 0.1],
    ] as const) {
      if (unit * z < 7) continue;
      ctx.beginPath();
      for (let x = Math.ceil(x0 / unit) * unit; x <= x1; x += unit) {
        ctx.moveTo(Math.round(sx(x)) + 0.5, 0);
        ctx.lineTo(Math.round(sx(x)) + 0.5, H);
      }
      for (let y = Math.ceil(y0 / unit) * unit; y <= y1; y += unit) {
        ctx.moveTo(0, Math.round(sy(y)) + 0.5);
        ctx.lineTo(W, Math.round(sy(y)) + 0.5);
      }
      ctx.globalAlpha = a * alpha;
      ctx.strokeStyle = colors.fg;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // The ground: a hatched line at ±0.00.
    const gy = proj(ORIGIN).y;
    ctx.globalAlpha = 0.7 * alpha;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
    ctx.globalAlpha = 0.4 * alpha;
    ctx.beginPath();
    for (let x = ((view.ox % 8) + 8) % 8; x < W; x += 8) {
      ctx.moveTo(x, gy);
      ctx.lineTo(x - 6, gy + 6);
    }
    ctx.stroke();
    ctx.globalAlpha = 0.75 * alpha;
    ctx.fillStyle = colors.muted;
    setFont(`400 9px ${MONO}`, "0.08em");
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.fillText("±0.00 · GROUND", 12, gy - 4);
  };

  const ringPoints = (r: number, y = 0, n = 72): [number, number][] => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const o = proj([Math.cos(a) * r, y, Math.sin(a) * r]);
      pts.push([o.x, o.y]);
    }
    return pts;
  };

  const drawGround3D = (alpha: number) => {
    if (alpha <= 0.01) return;
    // A perspective grid on the ground plane.
    ctx.strokeStyle = colors.fg;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.09 * alpha;
    ctx.beginPath();
    const R = 1000;
    for (let v = -R; v <= R; v += 100) {
      worldLine([v, 0, -R], [v, 0, R]);
      worldLine([-R, 0, v], [R, 0, v]);
    }
    ctx.stroke();
    // Growth rings and the compass ring, in red: construction.
    ctx.strokeStyle = colors.red;
    ctx.globalAlpha = 0.65 * alpha;
    ctx.lineWidth = 1;
    strokePolyline(ringPoints(150));
    ctx.setLineDash([5, 4]);
    ctx.globalAlpha = 0.5 * alpha;
    strokePolyline(ringPoints(270));
    ctx.globalAlpha = 0.3 * alpha;
    strokePolyline(ringPoints(390));
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.55 * alpha;
    const cr = 470;
    strokePolyline(ringPoints(cr, 0, 120));
    ctx.beginPath();
    for (let d = 0; d < 360; d += 10) {
      const a = (d * Math.PI) / 180;
      const l = d % 90 === 0 ? 30 : d % 30 === 0 ? 18 : 9;
      worldLine(
        [Math.cos(a) * cr, 0, Math.sin(a) * cr],
        [Math.cos(a) * (cr + l), 0, Math.sin(a) * (cr + l)],
      );
    }
    ctx.stroke();
    ctx.fillStyle = colors.red;
    setFont(`400 10px ${MONO}`, "0.1em");
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    (
      [
        ["E", 0],
        ["S", 90],
        ["W", 180],
        ["N", 270],
      ] as const
    ).forEach(([label, d]) => {
      const a = (d * Math.PI) / 180;
      const o = proj([Math.cos(a) * (cr + 52), 0, Math.sin(a) * (cr + 52)]);
      ctx.fillText(label, o.x, o.y);
    });
  };

  const drawConstruction = (e: number) => {
    // The central axis, through the whole plate.
    ctx.strokeStyle = colors.red;
    ctx.fillStyle = colors.red;
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = 0.7;
    ctx.setLineDash([7, 4, 1, 4]);
    const top = model.top + 110;
    ctx.beginPath();
    worldLine([0, -260, 0], [0, top, 0]);
    ctx.stroke();
    ctx.setLineDash([]);
    const t = proj([0, top, 0]);
    setFont(`400 9px ${MONO}`, "0.12em");
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText("AXIS", t.x, t.y - 4);
    // Crown radii, as arcs struck from the trunk's node.
    const a2 = 1 - e;
    if (a2 > 0.01) {
      ctx.setLineDash([2, 4]);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      [1, 2, 3].forEach((d) => {
        const r = reach2(d);
        const pts: [number, number][] = [];
        for (let i = 0; i <= 60; i++) {
          const a = -1.75 + (3.5 * i) / 60;
          const o = proj(
            mix(
              [r * Math.sin(a), TRUNK_H + r * Math.cos(a), 0],
              [r * Math.sin(a), TRUNK_H, r * Math.cos(a)],
              e,
            ),
          );
          pts.push([o.x, o.y]);
        }
        ctx.globalAlpha = 0.5 * a2;
        strokePolyline(pts);
        const end = pts[pts.length - 1]!;
        ctx.globalAlpha = 0.85 * a2;
        ctx.fillText(`R ${Math.round(r)}`, end[0] + 6, end[1] + 2);
      });
      ctx.setLineDash([]);
    }
  };

  /** The centre line of a limb from t0 to t1. */
  const centreLine = (edge: Edge, t1 = 1): [number, number][] => {
    const pts: [number, number][] = [];
    const n = Math.max(2, Math.ceil(t1 * (SAMPLES - 1)) + 1);
    for (let k = 0; k < n; k++) {
      const t = Math.min(t1, k / (SAMPLES - 1));
      pts.push(along(edge, t, centreAt(edge, t)));
    }
    return pts;
  };
  /** Edges from the ground to n, in order. */
  const edgePath = (n: SNode): Edge[] =>
    chain(n)
      .map((c) => (c === model.trunk ? trunkEdge : c.edge))
      .filter((x): x is Edge => !!x);
  const groundPath = (n: SNode) =>
    (n.below ? [] : [trunkEdge!]).concat(edgePath(n).filter((x) => x !== trunkEdge));

  const drawRedPath = (n: SNode, upTo = Infinity) => {
    const path = groundPath(n);
    ctx.strokeStyle = colors.red;
    ctx.lineWidth = 1.3;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    path.forEach((edge, i) => {
      const t1 = clamp(upTo - i);
      if (t1 <= 0) return;
      centreLine(edge, Math.min(t1, edge.grow)).forEach(([x, y], k) =>
        k === 0 && i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y),
      );
    });
    ctx.stroke();
    // The datum on the ground the path is measured from.
    const g = proj(ORIGIN);
    ctx.beginPath();
    ctx.moveTo(g.x - 7, g.y);
    ctx.lineTo(g.x + 7, g.y);
    ctx.moveTo(g.x, g.y - 4);
    ctx.lineTo(g.x, g.y + 4);
    ctx.stroke();
  };

  type StyleKey = "m" | "l" | "x";
  const styleOf = (s: SNode): StyleKey =>
    s.status === "mastered" ? "m" : s.status === "learning" ? "l" : "x";

  const drawStrands = (list: Edge[], lit: Set<SNode> | null) => {
    const lw = clamp(0.7 * Math.sqrt(view.zoom), 0.6, 1.3);
    const groups = new Map<string, Path2D>();
    const hatch = new Path2D();
    const shadeX = 0.7071;
    const shadeY = 0.7071;
    for (const e of list) {
      if (e.grow <= 0) continue;
      const order = e.node.order;
      const n = order.length;
      const wMin = Math.min(e.w0, e.w1);
      const stride = Math.max(1, Math.ceil((0.7 * n) / Math.max(wMin, 0.5)));
      const last = e.grow * (SAMPLES - 1);
      const kEnd = Math.ceil(last);
      for (let i = 0; i < n; i++) {
        const skill = order[i]!;
        const isLit = lit?.has(skill) ?? false;
        if (i % stride !== Math.floor(stride / 2) % stride && !isLit && n > 1) continue;
        const key = styleOf(skill) + (lit ? (isLit ? "+" : "-") : "");
        let path = groups.get(key);
        if (!path) groups.set(key, (path = new Path2D()));
        for (let k = 0; k <= kEnd; k++) {
          const t = Math.min(k, last) / (SAMPLES - 1);
          const [x, y] = along(e, t, strandOff(e, i, t));
          if (k === 0) path.moveTo(x, y);
          else path.lineTo(x, y);
        }
      }
      // Engraved hatching on the shade side (light from the upper left), once zoomed in.
      if (view.zoom < 0.5 || n < 2) continue;
      let acc = 0;
      const gap = view.zoom > 1.6 ? 3.5 : 5.5;
      for (let k = 1; k <= kEnd; k++) {
        const t = Math.min(k, last) / (SAMPLES - 1);
        const [px, py] = along(e, (k - 1) / (SAMPLES - 1), 0);
        const [qx, qy] = along(e, t, 0);
        acc += Math.hypot(qx - px, qy - py);
        if (acc < gap) continue;
        acc = 0;
        const nx = e.nrm[2 * k]!;
        const ny = e.nrm[2 * k + 1]!;
        const sgn = nx * shadeX + ny * shadeY >= 0 ? 1 : -1;
        const w = widthAt(e, t);
        const [ex, ey] = along(e, t, centreAt(e, t) + (sgn * w) / 2);
        const len = 2 + Math.min(7, w * 0.3);
        const tx = ny * -1;
        const ty = nx;
        hatch.moveTo(ex - sgn * nx * len * 0.9, ey - sgn * ny * len * 0.9);
        hatch.lineTo(
          ex + sgn * nx * len * 0.4 + tx * len * 0.5,
          ey + sgn * ny * len * 0.4 + ty * len * 0.5,
        );
      }
    }
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const [key, path] of groups) {
      const style = key[0] as StyleKey;
      const mark = key[1];
      ctx.setLineDash(style === "x" ? [0.5, 2.6 * Math.max(1, lw)] : []);
      ctx.strokeStyle = style === "x" ? colors.muted : colors.fg;
      const a = style === "m" ? 0.88 : style === "l" ? 0.42 : 0.75;
      ctx.globalAlpha = mark === "-" ? a * 0.18 : a;
      ctx.lineWidth = mark === "+" ? lw * 1.5 : lw;
      ctx.stroke(path);
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = colors.fg;
    ctx.lineWidth = 0.6;
    ctx.globalAlpha = (lit ? 0.12 : 0.32) * clamp((view.zoom - 0.5) * 3);
    ctx.stroke(hatch);
  };

  const drawRoots = (rootEdges: Edge[], lit: Set<SNode> | null) => {
    ctx.strokeStyle = colors.fg;
    ctx.lineCap = "round";
    for (const e of rootEdges) {
      if (e.grow <= 0) continue;
      const pts = centreLine(e, e.grow);
      const dim = lit && !lit.has(e.node);
      ctx.globalAlpha = (e.node.status === "mastered" ? 0.75 : 0.4) * (dim ? 0.25 : 1);
      ctx.lineWidth =
        clamp(1.4 - e.node.depth * 0.25, 0.6, 1.2) * clamp(Math.sqrt(view.zoom), 0.7, 1.4);
      ctx.setLineDash([3.5, 3]);
      strokePolyline(pts);
    }
    ctx.setLineDash([]);
  };

  const drawRequires = (focusNodes: Set<SNode>) => {
    if (view.zoom < 0.95 && !focusNodes.size) return;
    ctx.lineWidth = 0.8;
    for (const n of model.nodes) {
      for (const r of n.requires) {
        if (n.pop <= 0 || r.pop <= 0) continue;
        const strong = focusNodes.has(n) || focusNodes.has(r);
        if (!strong && view.zoom < 0.95) continue;
        const dx = n.sx - r.sx;
        const dy = n.sy - r.sy;
        const L = Math.hypot(dx, dy);
        if (L < 1) continue;
        const cx = (r.sx + n.sx) / 2 - dy * 0.18;
        const cy = (r.sy + n.sy) / 2 + dx * 0.18;
        // End short of the medallion, with an arrowhead along the curve's last tangent.
        const tEnd = 1 - (n.r + 4) / L;
        const qx = (1 - tEnd) ** 2 * r.sx + 2 * (1 - tEnd) * tEnd * cx + tEnd ** 2 * n.sx;
        const qy = (1 - tEnd) ** 2 * r.sy + 2 * (1 - tEnd) * tEnd * cy + tEnd ** 2 * n.sy;
        ctx.strokeStyle = strong ? colors.fg : colors.muted;
        ctx.fillStyle = ctx.strokeStyle;
        ctx.globalAlpha = strong ? 0.85 : 0.22;
        ctx.setLineDash([2.5, 3]);
        ctx.beginPath();
        ctx.moveTo(r.sx, r.sy);
        ctx.quadraticCurveTo(cx + (qx - n.sx) * 0.5, cy + (qy - n.sy) * 0.5, qx, qy);
        ctx.stroke();
        ctx.setLineDash([]);
        const ax = qx - (cx + (qx - n.sx) * 0.5);
        const ay = qy - (cy + (qy - n.sy) * 0.5);
        const al = Math.hypot(ax, ay) || 1;
        const ux = ax / al;
        const uy = ay / al;
        ctx.beginPath();
        ctx.moveTo(qx, qy);
        ctx.lineTo(qx - ux * 5 - uy * 2.4, qy - uy * 5 + ux * 2.4);
        ctx.lineTo(qx - ux * 5 + uy * 2.4, qy - uy * 5 - ux * 2.4);
        ctx.closePath();
        ctx.fill();
      }
    }
  };

  const glyphFont = (n: SNode, r: number) => {
    const g = n.raw.glyph ?? "·";
    const size = r * (g.length > 1 ? 0.95 : 1.25);
    return `italic 400 ${size.toFixed(1)}px ${SERIF}`;
  };

  const drawMedallion = (n: SNode, alpha: number) => {
    const r = n.r * n.pop;
    if (r <= 0.3) return;
    const { sx: x, sy: y } = n;
    const glyph = n.raw.glyph ?? "·";
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1;
    if (n.raw.capstone) {
      // A sealed double ring, ticked like a seal's edge.
      ctx.strokeStyle = n.status === "locked" ? colors.muted : colors.fg;
      ctx.beginPath();
      ctx.arc(x, y, r + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        ctx.moveTo(x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4));
        ctx.lineTo(x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7));
      }
      ctx.globalAlpha = alpha * 0.6;
      ctx.stroke();
      ctx.globalAlpha = alpha;
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    const solid = n.status === "mastered";
    ctx.fillStyle = solid ? colors.fg : colors.bg;
    ctx.fill();
    if (!solid) {
      ctx.strokeStyle = n.status === "locked" ? colors.muted : colors.fg;
      ctx.globalAlpha = alpha * (n.status === "locked" ? 0.5 : 1);
      ctx.stroke();
      ctx.globalAlpha = alpha;
    }
    // Skipped while the medallion is still popping in: arc() throws on a negative radius.
    if (n.status === "learning" && r > 3) {
      const p = clamp(n.raw.progress ?? 0);
      ctx.lineWidth = 2;
      ctx.strokeStyle = colors.fg;
      ctx.beginPath();
      ctx.arc(x, y, r - 1.5, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1;
    }
    if (n.status === "reach") {
      ctx.strokeStyle = colors.red;
      ctx.setLineDash([2.5, 2.5]);
      ctx.lineDashOffset = reduced ? 0 : -now * 6;
      ctx.beginPath();
      ctx.arc(x, y, r + 3.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
    }
    if (n === selected) {
      ctx.strokeStyle = colors.fg;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(x, y, r + 8, 0, Math.PI * 2);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        ctx.moveTo(x + dx * (r + 5), y + dy * (r + 5));
        ctx.lineTo(x + dx * (r + 12), y + dy * (r + 12));
      }
      ctx.stroke();
    }
    if (r > 4) {
      ctx.fillStyle = solid ? colors.bg : n.status === "locked" ? colors.muted : colors.fg;
      ctx.globalAlpha = alpha * (n.status === "locked" ? 0.6 : 1);
      setFont(glyphFont(n, r));
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(glyph, x, y + r * 0.04);
    }
  };

  type Box = [number, number, number, number];
  const overlaps = (a: Box, list: Box[]) =>
    list.some((b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]);

  const drawLabels = (lit: Set<SNode> | null) => {
    const z = view.zoom;
    const trunkX = model.trunk.sx;
    const placed: Box[] = [];
    const sorted = [...model.nodes].filter((n) => n.pop > 0.9).sort((a, b) => rank(a) - rank(b));
    ctx.lineJoin = "round";
    for (const n of sorted) {
      const zz = z * n.ss;
      const forced = n === hover || n === selected;
      const isDomain = n.depth === 1 && !n.below;
      const major = n.depth === 0 || isDomain || !!n.raw.capstone;
      const outer = !n.children.length;
      const show = forced || major || (n.below ? zz > 0.8 : outer ? zz > 0.75 : zz > 1.05);
      if (!show) continue;
      const withCode = forced || zz > 1.5;
      const alpha = lit && !lit.has(n) && !forced ? 0.3 : 1;
      const serif = major || n.below;
      const size = n.depth === 0 ? 16 : isDomain ? 16 : n.raw.capstone ? 15 : n.below ? 13 : 11;
      const font = serif ? `italic 400 ${size}px ${SERIF}` : `400 ${size}px ${SANS}`;
      setFont(font);
      const name = n.raw.name;
      const wName = ctx.measureText(name).width;
      const under = n.depth === 0 || n.raw.capstone;
      const right = under ? false : n.sx >= trunkX - 2;
      const gap = n.r + 6;
      const x = under ? n.sx : right ? n.sx + gap : n.sx - gap;
      let y = under ? n.sy + n.r + 8 + size * 0.6 : n.sy;
      const code = withCode ? codeLine(n) : "";
      const lineH = withCode ? 11 : 0;
      const w = Math.max(wName, code.length * 5.6);
      const box: Box = under
        ? [x - w / 2, y - size * 0.6, x + w / 2, y + size * 0.6 + lineH]
        : right
          ? [x, y - size * 0.6, x + w, y + size * 0.6 + lineH]
          : [x - w, y - size * 0.6, x, y + size * 0.6 + lineH];
      if (!forced && overlaps(box, placed)) continue;
      placed.push(box);
      ctx.textAlign = under ? "center" : right ? "left" : "right";
      ctx.textBaseline = "middle";
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = colors.bg;
      ctx.lineWidth = 3.5;
      ctx.strokeText(name, x, y);
      ctx.fillStyle = n.status === "locked" ? colors.muted : colors.fg;
      ctx.fillText(name, x, y);
      if (code) {
        setFont(`400 8px ${MONO}`, "0.08em");
        y += size * 0.5 + 6;
        ctx.strokeText(code, x, y);
        ctx.fillStyle = colors.muted;
        ctx.fillText(code, x, y);
      }
    }
  };
  const rank = (n: SNode) =>
    n === selected || n === hover
      ? -1
      : n.depth === 0 || n.raw.capstone
        ? 0
        : n.depth === 1 && !n.below
          ? 1
          : n.below
            ? 2
            : n.children.length
              ? 4
              : 3;
  const codeLine = (n: SNode) => {
    const state =
      n.status === "learning"
        ? `${Math.round(clamp(n.raw.progress ?? 0) * 100)}%`
        : n.status === "mastered"
          ? "MASTERED"
          : n.status === "reach"
            ? "IN REACH"
            : "LOCKED";
    const sub = n.children.length
      ? `${n.subtree.filter((s) => s.status === "mastered").length}/${n.subtree.length}`
      : "";
    return [n.code, sub, state].filter(Boolean).join("  ");
  };

  const drawPulses = (dt: number) => {
    if (reduced) return;
    const want = Math.min(18, Math.round(model.above.length / 5));
    if (pulses.length < want && Math.random() < dt * 3) {
      const skill = model.above[Math.floor(Math.random() * model.above.length)]!;
      const c = chain(skill);
      const stop = c.findIndex((n) => n.status === "locked" || n.status === "reach");
      const path = stop < 0 ? c : c.slice(0, stop + 1);
      pulses.push({ skill, path, u: 0, speed: 0.55 + Math.random() * 0.35, fade: 1 });
    }
    ctx.fillStyle = colors.fg;
    pulses = pulses.filter((p) => {
      if (p.u >= p.path.length) p.fade -= dt * 2;
      else p.u = Math.min(p.path.length, p.u + dt * p.speed);
      if (p.fade <= 0) return false;
      const i = Math.min(p.path.length - 1, Math.floor(p.u));
      const node = p.path[i]!;
      const edge = node === model.trunk ? trunkEdge : node.edge;
      if (!edge) return false;
      const t = p.u >= p.path.length ? 1 : p.u - i;
      if (t > edge.grow) return true;
      const slot = edge.node.order.indexOf(p.skill);
      if (slot < 0) return false;
      const [x, y] = along(edge, t, strandOff(edge, slot, t));
      ctx.globalAlpha = 0.85 * p.fade;
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
      return true;
    });
  };

  const drawAccession = () => {
    if (accession) {
      const t = (now - accession.start) / 1.1;
      drawRedPath(accession.node, t * accession.path.length);
      if (t >= 1) {
        commit(accession.node);
        bursts.push({ node: accession.node, start: now });
        accession = null;
      } else {
        const path = groundPath(accession.node);
        const u = t * path.length;
        const i = Math.min(path.length - 1, Math.floor(u));
        const edge = path[i];
        if (edge) {
          const tt = u - i;
          const [x, y] = along(edge, tt, centreAt(edge, tt));
          ctx.fillStyle = colors.red;
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]!;
      const t = (now - b.start) / 0.8;
      if (t >= 1) {
        bursts.splice(i, 1);
        continue;
      }
      const r = b.node.r + 4 + 30 * Math.sqrt(t);
      ctx.strokeStyle = colors.red;
      ctx.lineWidth = 1.5 * (1 - t) + 0.3;
      ctx.globalAlpha = 1 - t;
      ctx.beginPath();
      ctx.arc(b.node.sx, b.node.sy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = colors.fg;
      ctx.globalAlpha = (1 - t) * 0.5;
      ctx.beginPath();
      ctx.arc(b.node.sx, b.node.sy, r * 0.7, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  let last = performance.now() / 1000;
  const render = () => {
    raf = 0;
    now = performance.now() / 1000;
    const dt = Math.min(0.05, now - last);
    last = now;
    if (!visible || !W) return;
    if (isNaN(growStart)) growStart = now;

    // Advance animations.
    let animating = false;
    if (morph) {
      const k = clamp((now - morph.start) / morph.dur);
      view.t = morph.from + (view.target - morph.from) * k;
      if (k >= 1) morph = null;
      animating = true;
    }
    if (tween) {
      const k = easeInOut(clamp((now - tween.start) / tween.dur));
      view.zoom = tween.from[0] + (tween.to[0] - tween.from[0]) * k;
      view.ox = tween.from[1] + (tween.to[1] - tween.from[1]) * k;
      view.oy = tween.from[2] + (tween.to[2] - tween.from[2]) * k;
      if (k >= 1) tween = null;
      animating = true;
    }
    const idle = now - lastTouch > 3 && !selected && !hover && !drag;
    if (!reduced && view.target === 1 && view.t > 0.99 && idle) {
      view.yaw += dt * 0.07;
      animating = true;
    }
    const g = now - growStart;
    if (isFinite(g) && g < 4.2) animating = true;
    if (!reduced && (pulses.length || model.above.some((n) => n.status === "reach")))
      animating = true;
    if (accession || bursts.length) animating = true;

    // The next frame is booked before this one is drawn, so a frame that throws can't stall
    // the animation (the error still reaches the console).
    if (animating) schedule();
    if (dirty || animating) {
      dirty = false;
      draw(dt);
      updateReadout();
    }
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(render);
  };
  const invalidate = () => {
    dirty = true;
    schedule();
  };

  const draw = (dt: number) => {
    const e = easeInOut(view.t);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, W, H);
    const rootEdges = frame();

    const focusNode = hover ?? selected;
    const lit = focusNode ? new Set<SNode>([...focusNode.subtree, ...chain(focusNode)]) : null;

    drawPaper(1 - e);
    drawRoots(rootEdges, lit);
    for (const n of model.nodes) if (n.below) drawMedallion(n, lit && !lit.has(n) ? 0.3 : 1);
    drawGround3D(e);
    drawConstruction(e);

    const limbEdges = [trunkEdge!, ...edges].sort((a, b) => a.z - b.z);
    drawStrands(e > 0.05 ? limbEdges : [trunkEdge!, ...edges], lit);
    const related = new Set<SNode>();
    if (focusNode)
      [focusNode, ...focusNode.requires, ...focusNode.dependents].forEach((n) => related.add(n));
    drawRequires(related);
    if (focusNode && !accession) drawRedPath(focusNode);
    drawPulses(dt);
    const nodes = model.above.slice().sort((a, b) => a.sz - b.sz);
    for (const n of nodes) drawMedallion(n, lit && !lit.has(n) ? 0.3 : 1);
    drawAccession();
    drawLabels(lit);
    ctx.globalAlpha = 1;
  };

  const updateReadout = () => {
    const total = model.nodes.length;
    const have = model.nodes.filter(
      (n) => n.status === "mastered" || n.status === "learning",
    ).length;
    const yaw = ((((view.yaw * 180) / Math.PI) % 360) + 360) % 360;
    const parts = [
      `${have} / ${total} accessioned`,
      `${points()} pt`,
      `scale 1 : ${(1 / view.zoom).toFixed(2)}`,
    ];
    if (view.target === 1)
      parts.push(`θ ${Math.round(yaw)}° φ ${Math.round((view.pitch * 180) / Math.PI)}°`);
    const text = parts.join(" · ");
    if (readout.textContent !== text) readout.textContent = text;
  };

  // ── Panel ──
  const medalSvg = (n: SNode, size = 92) => {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "-50 -50 100 100");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("sk-medal", `is-${n.status}`);
    const circle = (r: number, cls: string) => {
      const c = document.createElementNS(SVG_NS, "circle");
      c.setAttribute("r", String(r));
      c.setAttribute("class", cls);
      svg.append(c);
      return c;
    };
    if (n.raw.capstone) circle(40, "seal");
    circle(33, "disc");
    if (n.status === "learning") {
      const arc = circle(30, "progress");
      const c = 2 * Math.PI * 30;
      arc.setAttribute("stroke-dasharray", `${c * clamp(n.raw.progress ?? 0)} ${c}`);
      arc.setAttribute("transform", "rotate(-90)");
    }
    if (n.status === "reach") circle(40, "reach");
    const t = document.createElementNS(SVG_NS, "text");
    t.setAttribute("class", "glyph");
    t.setAttribute("y", "1");
    t.textContent = n.raw.glyph ?? "·";
    svg.append(t);
    return svg;
  };

  const chip = (n: SNode) => {
    const b = button("sk-chip", n.raw.name);
    b.dataset.status = n.status;
    b.addEventListener("click", () => select(n, true));
    return b;
  };

  const renderPanel = () => {
    panel.replaceChildren();
    const n = selected;
    if (!n) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
    const head = el("header", "sk-panel-head");
    const domain = n.below ? "Foundations" : (n.domain?.raw.name ?? "Trunk");
    head.append(el("span", "sk-k", `${tree.meta?.ref ?? "GS-T"} · Depth ${n.depth} · ${domain}`));
    const bEdit = button(
      "sk-link",
      editing ? "View" : "Edit",
      editing ? "Back to the skill" : "Edit this skill",
    );
    bEdit.addEventListener("click", () => {
      editing = !editing;
      renderPanel();
    });
    const close = button("sk-x", "×", "Close");
    close.addEventListener("click", () => select(null));
    head.append(bEdit, close);
    panel.append(head);

    const body = el("div", "sk-panel-body");
    panel.append(body);
    if (editing) {
      body.append(editor(n));
      return;
    }
    body.append(medalSvg(n));
    body.append(el("h3", "sk-name", n.raw.name));
    const stats = el("p", "sk-stats");
    const stat = (k: string, v: string) => {
      stats.append(el("span", "", k), el("b", "", v));
    };
    stat("Status", STATUS_LABEL[n.status]);
    stat("Cost", String(n.raw.cost ?? 1));
    stat("Opens", String(unlocks(n).length));
    body.append(stats);
    if (n.status === "learning") {
      const p = clamp(n.raw.progress ?? 0);
      const bar = el("div", "sk-progress");
      bar.style.setProperty("--p", String(p));
      bar.setAttribute("role", "progressbar");
      bar.setAttribute("aria-valuenow", String(Math.round(p * 100)));
      bar.setAttribute("aria-valuemin", "0");
      bar.setAttribute("aria-valuemax", "100");
      const row = el("div", "sk-progress-row");
      row.append(bar, el("span", "sk-k", `${Math.round(p * 100)}%`));
      body.append(row);
    }
    if (n.raw.summary) body.append(el("p", "sk-summary", n.raw.summary));

    const path = el("nav", "sk-path");
    path.setAttribute("aria-label", "Path from the ground");
    path.append(el("span", "", "Ground"));
    chain(n).forEach((c, i) => {
      path.append(el("span", "sk-sep", i === 0 ? "·" : "›"));
      const b = button("sk-step", c.raw.name);
      if (c === n) b.setAttribute("aria-current", "true");
      b.addEventListener("click", () => select(c, true));
      path.append(b);
    });
    body.append(path);

    const requires = [...(n.parent ? [n.parent] : []), ...n.requires];
    const opens = unlocks(n);
    if (requires.length || opens.length) {
      const links = el("div", "sk-links");
      if (requires.length) {
        links.append(el("h4", "sk-k", "Requires"));
        const row = el("div", "sk-chips");
        requires.forEach((r) => row.append(chip(r)));
        links.append(row);
      }
      if (opens.length) {
        links.append(el("h4", "sk-k", "Unlocks"));
        const row = el("div", "sk-chips");
        opens.forEach((r) => row.append(chip(r)));
        links.append(row);
      }
      body.append(links);
    }
    if (n.raw.note) {
      const a = el("a", "sk-note internal", "Open note ↗");
      a.href = `${pageRoot}${n.raw.note.replace(/^\/+/, "")}`;
      body.append(a);
    }

    const act = button("sk-accession", "");
    const cost = n.raw.cost ?? 1;
    const left = points();
    if (n.status === "mastered" || n.status === "learning") {
      act.textContent = n.status === "learning" ? "In progress" : "Accessioned";
      act.disabled = true;
    } else if (n.status === "locked") {
      const missing = [
        ...(n.parent && !owned(n.parent) ? [n.parent] : []),
        ...n.requires.filter((r) => !owned(r)),
      ];
      act.textContent = `Locked · needs ${missing.map((m) => m.raw.name).join(", ")}`;
      act.disabled = true;
    } else if (left < cost) {
      act.textContent = `Needs ${cost} pt · ${left} left`;
      act.disabled = true;
    } else {
      act.append(el("span", "", `Accession · ${cost} pt`), el("span", "", "→"));
      act.addEventListener("click", () => startAccession(n));
    }
    if (accession) act.disabled = true;
    body.append(act);

    const footer = el("footer", "sk-panel-foot");
    footer.append(
      el("span", "", `Fig ${n.code}`),
      el("span", "", `${n.subtree.length} strand${n.subtree.length === 1 ? "" : "s"}`),
    );
    panel.append(footer);
  };

  const select = (n: SNode | null, move = false) => {
    if (n !== selected) editing = false;
    selected = n;
    renderPanel();
    if (n) {
      live.textContent = `${n.raw.name}, ${STATUS_LABEL[n.status]}.`;
      if (move) focus(n, Math.max(view.zoom, 1.1));
      else focus(n);
    }
    invalidate();
  };

  const startAccession = (n: SNode) => {
    if (accession || n.status !== "reach" || points() < (n.raw.cost ?? 1)) return;
    if (reduced) {
      commit(n);
      return;
    }
    accession = { node: n, path: chain(n), start: now };
    renderPanel();
    invalidate();
  };
  const commit = (n: SNode) => {
    accessioned.add(n.id);
    store.set(`${key}:accessioned`, [...accessioned]);
    refreshStatus();
    live.textContent = `${n.raw.name} accessioned. ${unlocks(n).filter((u) => u.status === "reach").length} now within reach.`;
    renderPanel();
    invalidate();
  };

  // ── Editor ──
  const allRaw = () => model.nodes.map((n) => n.raw);
  const uniqueId = (base: string) => {
    let id = base;
    for (let i = 2; model.byId.has(id); i++) id = `${base}-${i}`;
    return id;
  };
  const changed = (keep: string | null) => {
    store.set(`${key}:draft`, { source: sourceHash, tree });
    bJson.classList.add("is-draft");
    bJson.title = "The tree has unsaved edits: download it from here";
    model = buildModel(tree);
    refreshStatus();
    selected = keep ? (model.byId.get(keep) ?? null) : null;
    renderPanel();
    invalidate();
  };

  const editor = (n: SNode) => {
    const form = el("form", "sk-form");
    const field = (label: string, input: HTMLElement, hintText?: string) => {
      const l = el("label", "sk-field");
      l.append(el("span", "sk-k", label), input);
      if (hintText) l.append(el("small", "", hintText));
      form.append(l);
      return input;
    };
    const text = (value: string | undefined, attrs: Record<string, string> = {}) => {
      const i = el("input");
      i.value = value ?? "";
      for (const [k, v] of Object.entries(attrs)) i.setAttribute(k, v);
      return i;
    };
    const fName = field("Name", text(n.raw.name, { required: "" })) as HTMLInputElement;
    const fId = field(
      "Id",
      text(n.raw.id, { required: "", pattern: "[a-z0-9][a-z0-9-]*" }),
    ) as HTMLInputElement;
    const fGlyph = field("Glyph", text(n.raw.glyph, { maxlength: "3" })) as HTMLInputElement;
    const fCode =
      n.depth === 1 && !n.below
        ? (field("Code", text(n.raw.code ?? n.code, { maxlength: "4" })) as HTMLInputElement)
        : null;
    const fCost = field(
      "Cost",
      text(String(n.raw.cost ?? 1), { type: "number", min: "0", step: "1" }),
    ) as HTMLInputElement;
    const fStatus = el("select");
    for (const [v, label] of [
      ["", "Not yet (computed)"],
      ["mastered", "Mastered"],
      ["learning", "Learning"],
      ["locked", "Locked"],
    ]) {
      const o = el("option", "", label);
      o.value = v!;
      fStatus.append(o);
    }
    fStatus.value = n.raw.status ?? "";
    field("Status", fStatus);
    const fProgress = field(
      "Progress %",
      text(n.raw.progress !== undefined ? String(Math.round(n.raw.progress * 100)) : "", {
        type: "number",
        min: "0",
        max: "100",
      }),
      "Shown while learning.",
    ) as HTMLInputElement;
    const fSummary = el("textarea");
    fSummary.rows = 3;
    fSummary.value = n.raw.summary ?? "";
    field("Summary", fSummary);
    const fNote = field(
      "Note",
      text(n.raw.note, { placeholder: "backlog/some-note" }),
      "A page slug on this site.",
    ) as HTMLInputElement;
    const fRequires = field(
      "Requires",
      text((n.raw.requires ?? []).join(", "), { list: "sk-ids" }),
      "Skill ids, comma separated.",
    ) as HTMLInputElement;
    const ids = el("datalist");
    ids.id = "sk-ids";
    model.nodes.forEach((m) => {
      const o = el("option");
      o.value = m.id;
      o.label = m.raw.name;
      ids.append(o);
    });
    form.append(ids);
    const checks = el("div", "sk-checks");
    const check = (label: string, on: boolean | undefined) => {
      const l = el("label", "sk-check");
      const c = el("input");
      c.type = "checkbox";
      c.checked = !!on;
      l.append(c, document.createTextNode(label));
      checks.append(l);
      return c;
    };
    const fLeader = n.depth === 1 && !n.below ? check("Leader (central stem)", n.raw.leader) : null;
    const fCapstone = check("Capstone", n.raw.capstone);
    form.append(checks);
    const error = el("p", "sk-json-error");
    form.append(error);

    const actions = el("div", "sk-form-actions");
    const save = button("sk-btn is-solid", "Save");
    save.type = "submit";
    const addChild = button("sk-btn", "+ Child");
    const del = button("sk-btn", "Delete");
    if (n === model.trunk) del.disabled = true;
    actions.append(save, addChild, del);
    form.append(actions);

    const apply = () => {
      const id = slugify(fId.value.trim() || fName.value);
      if (id !== n.id && model.byId.has(id)) {
        error.textContent = `Another skill already has the id “${id}”.`;
        return false;
      }
      const raw = n.raw;
      if (id !== raw.id) {
        for (const r of allRaw())
          if (r.requires) r.requires = r.requires.map((x) => (x === raw.id ? id : x));
        if (accessioned.delete(raw.id)) accessioned.add(id);
        store.set(`${key}:accessioned`, [...accessioned]);
        raw.id = id;
      }
      raw.name = fName.value.trim() || raw.name;
      const set = <K extends keyof RawNode>(k: K, v: RawNode[K] | undefined) => {
        if (v === undefined || v === "" || (Array.isArray(v) && !v.length) || v === false)
          delete raw[k];
        else raw[k] = v;
      };
      set("glyph", fGlyph.value.trim());
      if (fCode) set("code", fCode.value.trim().toUpperCase());
      set("cost", Math.max(0, Math.round(Number(fCost.value) || 0)));
      set("status", (fStatus.value || undefined) as Declared | undefined);
      set("progress", fProgress.value === "" ? undefined : clamp(Number(fProgress.value) / 100));
      set("summary", fSummary.value.trim());
      set("note", fNote.value.trim());
      set(
        "requires",
        fRequires.value.split(/[\s,]+/).filter((x) => x && x !== id && model.byId.has(x)),
      );
      if (fLeader) {
        if (fLeader.checked) model.trunk.raw.children?.forEach((c) => delete c.leader);
        set("leader", fLeader.checked);
      }
      set("capstone", fCapstone.checked);
      return id;
    };
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const id = apply();
      if (id === false) return;
      editing = false;
      changed(id);
    });
    addChild.addEventListener("click", () => {
      const id = apply();
      if (id === false) return;
      const child: RawNode = {
        id: uniqueId("new-skill"),
        name: "New skill",
        glyph: "·",
        cost: 1,
        summary: "",
      };
      (n.raw.children ??= []).push(child);
      editing = true;
      changed(child.id);
      panel.querySelector<HTMLInputElement>(".sk-form input")?.select();
    });
    del.addEventListener("click", () => {
      if (
        !window.confirm(`Delete “${n.raw.name}” and the ${n.subtree.length - 1} skills above it?`)
      )
        return;
      const gone = new Set(n.subtree.map((s) => s.id));
      const list = n.parent ? n.parent.raw.children! : (tree.roots ?? []);
      list.splice(list.indexOf(n.raw), 1);
      for (const r of allRaw()) if (r.requires) r.requires = r.requires.filter((x) => !gone.has(x));
      editing = false;
      changed(n.parent?.id ?? null);
    });
    return form;
  };

  // ── JSON ──
  const exportTree = (): RawTree => {
    const copy = JSON.parse(JSON.stringify(tree)) as RawTree;
    const walk = (r: RawNode) => {
      if (accessioned.has(r.id) && r.status !== "mastered") {
        r.status = "mastered";
        delete r.progress;
      }
      r.children?.forEach(walk);
    };
    walk(copy.trunk);
    copy.roots?.forEach(walk);
    return copy;
  };
  const openJson = () => {
    textarea.value = JSON.stringify(exportTree(), null, 2);
    dialogError.textContent = "";
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  };
  const closeJson = () =>
    typeof dialog.close === "function" ? dialog.close() : dialog.removeAttribute("open");
  const replaceTree = (next: RawTree, draftState: boolean) => {
    tree = next;
    model = buildModel(tree);
    refreshStatus();
    store.set(`${key}:draft`, draftState ? { source: sourceHash, tree } : null);
    bJson.classList.toggle("is-draft", draftState);
    selected = selected ? (model.byId.get(selected.id) ?? null) : null;
    renderPanel();
    fit();
    invalidate();
  };
  jApply.addEventListener("click", () => {
    let value: unknown;
    try {
      value = JSON.parse(textarea.value);
    } catch (error) {
      dialogError.textContent = `Not valid JSON: ${(error as Error).message}`;
      return;
    }
    const checked = validate(value);
    if (typeof checked === "string") {
      dialogError.textContent = checked;
      return;
    }
    replaceTree(checked, true);
    closeJson();
  });
  jDownload.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(exportTree(), null, 2) + "\n"], {
      type: "application/json",
    });
    const a = el("a");
    a.href = URL.createObjectURL(blob);
    a.download = "skill-tree.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  jCopy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(textarea.value);
      jCopy.textContent = "Copied";
    } catch {
      textarea.select();
      jCopy.textContent = "Select all ⌘C";
    }
    setTimeout(() => (jCopy.textContent = "Copy"), 1600);
  });
  jRevert.addEventListener("click", () => {
    if (!window.confirm("Discard your edits and go back to the tree on this page?")) return;
    replaceTree(JSON.parse(sourceText) as RawTree, false);
    textarea.value = JSON.stringify(exportTree(), null, 2);
  });
  dialogClose.addEventListener("click", (ev) => {
    ev.preventDefault();
    closeJson();
  });

  // ── Search ──
  let hits: SNode[] = [];
  let active = 0;
  const score = (n: SNode, q: string): [number, number[]] | null => {
    const name = n.raw.name.toLowerCase();
    if (n.code.toLowerCase().startsWith(q) || n.id.startsWith(q)) return [3, []];
    const at = name.indexOf(q);
    if (at === 0) return [0, [...q].map((_, i) => i)];
    if (at > 0) return [name[at - 1] === " " ? 1 : 2, [...q].map((_, i) => at + i)];
    const marks: number[] = [];
    let j = 0;
    for (let i = 0; i < name.length && j < q.length; i++)
      if (name[i] === q[j]) (marks.push(i), j++);
    return j === q.length ? [4, marks] : null;
  };
  const renderResults = () => {
    const q = search.value.trim().toLowerCase();
    results.replaceChildren();
    if (!q) {
      results.hidden = true;
      hits = [];
      return;
    }
    const scored = model.nodes
      .map((n) => ({ n, s: score(n, q) }))
      .filter((x): x is { n: SNode; s: [number, number[]] } => !!x.s)
      .sort((a, b) => a.s[0] - b.s[0] || a.n.raw.name.localeCompare(b.n.raw.name))
      .slice(0, 8);
    hits = scored.map((x) => x.n);
    active = Math.min(active, Math.max(0, hits.length - 1));
    if (!scored.length) results.append(el("li", "sk-empty", "No skill by that name."));
    scored.forEach(({ n, s }, i) => {
      const li = el("li", "sk-result");
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", String(i === active));
      const name = el("span", "sk-result-name");
      [...n.raw.name].forEach((ch, k) =>
        name.append(s[1].includes(k) ? el("u", "", ch) : document.createTextNode(ch)),
      );
      li.append(name, el("span", "sk-k", n.code));
      li.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        choose(n);
      });
      results.append(li);
    });
    results.hidden = false;
  };
  const choose = (n: SNode) => {
    search.value = "";
    renderResults();
    search.blur();
    select(n, true);
  };
  search.addEventListener("input", () => {
    active = 0;
    renderResults();
  });
  search.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault();
      if (!hits.length) return;
      active = (active + (ev.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length;
      renderResults();
    } else if (ev.key === "Enter") {
      ev.preventDefault();
      const n = hits[active];
      if (n) choose(n);
    } else if (ev.key === "Escape") {
      search.value = "";
      renderResults();
      search.blur();
    }
  });
  search.addEventListener("blur", () => setTimeout(() => (results.hidden = true), 120));
  search.addEventListener("focus", renderResults);

  // ── Pointer ──
  const pointers = new Map<number, { x: number; y: number }>();
  let drag: { x: number; y: number; moved: number; shift: boolean } | null = null;
  let pinch: { d: number; x: number; y: number } | null = null;
  const local = (ev: { clientX: number; clientY: number }) => {
    const r = canvas.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  };
  const hit = (x: number, y: number): SNode | null => {
    let best: SNode | null = null;
    let bd = Infinity;
    for (const n of model.nodes) {
      if (n.pop <= 0) continue;
      const d = Math.hypot(n.sx - x, n.sy - y);
      if (d < n.r + 6 && d - n.sz * 0.001 < bd) {
        best = n;
        bd = d;
      }
    }
    return best;
  };
  const zoomAt = (x: number, y: number, factor: number) => {
    const z = clamp(view.zoom * factor, 0.15, 8);
    const k = z / view.zoom;
    view.ox = x - (x - view.ox) * k;
    view.oy = y - (y - view.oy) * k;
    view.zoom = z;
    tween = null;
    invalidate();
  };
  const touch = () => {
    lastTouch = now = performance.now() / 1000;
  };
  const onDown = (ev: PointerEvent) => {
    touch();
    canvas.setPointerCapture(ev.pointerId);
    const p = local(ev);
    pointers.set(ev.pointerId, p);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()] as [{ x: number; y: number }, { x: number; y: number }];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      drag = null;
    } else drag = { x: p.x, y: p.y, moved: 0, shift: ev.shiftKey };
    tween = null;
    hint.classList.add("is-gone");
  };
  const onMove = (ev: PointerEvent) => {
    const p = local(ev);
    if (pointers.has(ev.pointerId)) pointers.set(ev.pointerId, p);
    if (pinch && pointers.size === 2) {
      touch();
      const [a, b] = [...pointers.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      view.ox += mx - pinch.x;
      view.oy += my - pinch.y;
      zoomAt(mx, my, d / (pinch.d || d));
      pinch = { d, x: mx, y: my };
      return;
    }
    if (drag) {
      touch();
      const dx = p.x - drag.x;
      const dy = p.y - drag.y;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      drag.x = p.x;
      drag.y = p.y;
      if (view.target === 1 && !drag.shift && !ev.shiftKey) {
        view.yaw += dx * 0.006;
        view.pitch = clamp(view.pitch + dy * 0.004, 0.02, 1.25);
      } else {
        view.ox += dx;
        view.oy += dy;
      }
      invalidate();
      return;
    }
    const n = hit(p.x, p.y);
    if (n !== hover) {
      hover = n;
      canvas.style.cursor = n ? "pointer" : "";
      invalidate();
    }
  };
  const onUp = (ev: PointerEvent) => {
    pointers.delete(ev.pointerId);
    if (pointers.size < 2) pinch = null;
    if (drag && drag.moved < 5) {
      const p = local(ev);
      const n = hit(p.x, p.y);
      if (n || selected) select(n);
    }
    drag = null;
    if (ev.pointerType !== "mouse") hover = null;
    invalidate();
  };
  const onLeave = () => {
    if (hover) {
      hover = null;
      canvas.style.cursor = "";
      invalidate();
    }
  };
  const onWheel = (ev: WheelEvent) => {
    ev.preventDefault();
    touch();
    const p = local(ev);
    const delta = ev.deltaMode === 1 ? ev.deltaY * 16 : ev.deltaY;
    zoomAt(p.x, p.y, Math.exp(-delta * (ev.ctrlKey ? 0.01 : 0.0015)));
    hint.classList.add("is-gone");
  };
  const onDouble = (ev: MouseEvent) => {
    const p = local(ev);
    const n = hit(p.x, p.y);
    if (n) {
      selected = n;
      renderPanel();
      focus(n, clamp(Math.max(view.zoom * 1.8, 2.2), 0.15, 6));
    } else zoomAt(p.x, p.y, 1.6);
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("dblclick", onDouble);

  // ── Controls ──
  b2.addEventListener("click", () => setMode(0));
  b3.addEventListener("click", () => setMode(1));
  bFit.addEventListener("click", () => fit());
  bJson.addEventListener("click", openJson);
  bReset.addEventListener("click", () => {
    if (!accessioned.size) {
      live.textContent = "Nothing to reset: no skills accessioned in this browser.";
      return;
    }
    if (!window.confirm("Clear the skills you accessioned in this browser?")) return;
    accessioned = new Set();
    store.set(`${key}:accessioned`, null);
    refreshStatus();
    renderPanel();
    invalidate();
  });
  bTheme.addEventListener("click", () => {
    const frameToggle = document.querySelector<HTMLElement>(
      "[data-gsn-action='theme'], [data-gs-theme-toggle]",
    );
    if (frameToggle) return frameToggle.click();
    const html = document.documentElement;
    const next = html.getAttribute("saved-theme") === "dark" ? "light" : "dark";
    html.setAttribute("saved-theme", next);
    store.set("theme", null);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // The choice lasts for this page only.
    }
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: next } }));
  });
  const setFull = (on: boolean) => {
    plate.classList.toggle("is-full", on);
    document.documentElement.classList.toggle("sk-locked", on);
    bFull.setAttribute("aria-pressed", String(on));
    bFull.setAttribute("aria-label", on ? "Leave full screen" : "Full screen");
    if (on) plate.focus({ preventScroll: true });
  };
  bFull.addEventListener("click", () => setFull(!plate.classList.contains("is-full")));

  const typing = (t: EventTarget | null) =>
    t instanceof HTMLElement &&
    (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  const onKey = (ev: KeyboardEvent) => {
    if (dialog.open) return;
    if ((ev.key === "k" || ev.key === "K") && (ev.metaKey || ev.ctrlKey)) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      search.focus();
      return;
    }
    if (typing(ev.target) || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    switch (ev.key) {
      case "/":
        ev.preventDefault();
        ev.stopImmediatePropagation();
        search.focus();
        break;
      case "2":
        setMode(0);
        break;
      case "3":
        setMode(1);
        break;
      case "f":
      case "F":
        fit();
        break;
      case "+":
      case "=":
        zoomAt(W / 2, H / 2, 1.25);
        break;
      case "-":
        zoomAt(W / 2, H / 2, 0.8);
        break;
      case "Escape":
        if (selected) select(null);
        else if (plate.classList.contains("is-full")) setFull(false);
        break;
    }
  };
  window.addEventListener("keydown", onKey, true);

  // ── Size, theme, visibility ──
  let firstFit = true;
  const resize = () => {
    const r = plate.getBoundingClientRect();
    const w = Math.round(r.width);
    const h = Math.round(r.height);
    if (!w || !h) return;
    if (W && !firstFit) {
      view.ox += (w - W) / 2;
      view.oy += (h - H) / 2;
    }
    W = w;
    H = h;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    if (firstFit) {
      firstFit = false;
      [view.zoom, view.ox, view.oy] = fitFor(view.target);
    }
    invalidate();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(plate);
  const io = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    if (visible) invalidate();
  });
  io.observe(plate);
  const onTheme = () => requestAnimationFrame(readColors);
  document.addEventListener("themechange", onTheme);
  const mo = new MutationObserver(onTheme);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["saved-theme", "class"],
  });
  const onVisibility = () => {
    visible = !document.hidden;
    last = performance.now() / 1000;
    invalidate();
  };
  document.addEventListener("visibilitychange", onVisibility);
  document.fonts?.ready.then(invalidate).catch(() => {});

  // ── Start ──
  const title = tree.meta?.title ?? "Accession of Skills";
  refLabel.textContent = `${tree.meta?.ref ?? "GS-S"} · ${title}`;
  motto.textContent = tree.meta?.motto ?? "";
  canvas.setAttribute(
    "aria-label",
    `${title}: ${model.nodes.length} skills drawn as a tree. Search to open any skill.`,
  );
  b2.setAttribute("aria-pressed", "false");
  b3.setAttribute("aria-pressed", "true");
  if (draft && draft.source === sourceHash) bJson.classList.add("is-draft");
  readColors();
  refreshStatus();
  resize();

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    mo.disconnect();
    window.removeEventListener("keydown", onKey, true);
    document.removeEventListener("themechange", onTheme);
    document.removeEventListener("visibilitychange", onVisibility);
    document.documentElement.classList.remove("sk-locked");
    if (dialog.open) closeJson();
    plate.remove();
    root.classList.remove("is-ready");
  };
}

document.addEventListener("nav", () => {
  document.querySelectorAll<HTMLElement>("[data-gs-skills]").forEach((root) => {
    const cleanup = mount(root);
    window.addCleanup?.(cleanup);
  });
});
