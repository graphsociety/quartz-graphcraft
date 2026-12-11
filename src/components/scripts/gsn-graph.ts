/* eslint-disable no-restricted-syntax -- the mount returns its own teardown, which the caller runs */
// The global graph, opened as a tab (graphsociety.inline.ts): every note, folder and tag on a
// canvas in the stage, and a details panel in the aside.
// - The network grows in from the note you were reading, ring by ring (stagger by hop).
// - Hover pulses a node toward the accent, a slow signal-like beat, and sends a ping ring out.
// - A click selects it: it turns accent, the rest of the network dims, and signals travel its
//   edges. It stays selected until a click on empty canvas (or Escape).
// - The panel reads the whole network (counts, density, clustering, degree distribution, hubs)
//   until a node is selected, then that node: what it is, its numbers and its connections.

type Entry = { slug: string; title: string; links: string[]; tags: string[]; content: string };
declare const fetchData: Promise<Record<string, Entry>>;

type Kind = "note" | "folder" | "tag";
type Rel = "link" | "contains" | "tag";

interface GNode {
  id: string;
  title: string;
  kind: Kind;
  page: boolean; // has a page of its own
  desc: string;
  tags: string[];
  x: number;
  y: number;
  vx: number;
  vy: number;
  fixed: boolean;
  r: number;
  deg: number;
  outs: number;
  ins: number;
  comp: number;
  btw: number;
  hop: number;
  born: number;
}

interface GEdge {
  a: number;
  b: number;
  rel: Rel;
}

interface Graph {
  nodes: GNode[];
  edges: GEdge[];
  adj: number[][];
  stats: {
    folders: number;
    tags: number;
    density: number;
    avgDeg: number;
    comps: number;
    largest: number;
    isolates: number;
    clustering: number;
    diameter: number;
    avgPath: number;
    hist: { label: string; lo: number; hi: number; n: number }[];
  };
  btwRank: Map<number, number>;
}

type RGB = [number, number, number];

const EASE = (t: number) => 1 - Math.pow(1 - t, 3);
const EASE_OUT_BACK = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// ---------- the network ----------

function build(index: Record<string, Entry>, focus: string): Graph {
  const nodes: GNode[] = [];
  const at = new Map<string, number>();
  const add = (
    id: string,
    title: string,
    kind: Kind,
    page: boolean,
    desc = "",
    tags: string[] = [],
  ) => {
    if (at.has(id)) return at.get(id)!;
    at.set(id, nodes.length);
    nodes.push({
      id,
      title,
      kind,
      page,
      desc,
      tags,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      fixed: false,
      r: 3,
      deg: 0,
      outs: 0,
      ins: 0,
      comp: 0,
      btw: 0,
      hop: 0,
      born: 0,
    });
    return nodes.length - 1;
  };
  const kindOf = (slug: string): Kind =>
    slug.startsWith("tags/") ? "tag" : slug.endsWith("/index") ? "folder" : "note";
  for (const e of Object.values(index)) {
    const desc = (e.content ?? "").replace(/\s+/g, " ").trim();
    add(e.slug, e.title || e.slug, kindOf(e.slug), true, desc, e.tags ?? []);
  }

  const keyed = new Map<string, GEdge>();
  const link = (a: number, b: number, rel: Rel) => {
    if (a === b) return;
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (keyed.has(key)) return;
    keyed.set(key, { a, b, rel });
  };
  const resolve = (raw: string) => {
    let s = raw.replace(/^\.?\/+|\/+$/g, "").split("#")[0];
    if (s === "") s = "index";
    if (at.has(s)) return at.get(s)!;
    if (at.has(`${s}/index`)) return at.get(`${s}/index`)!;
    return -1;
  };

  // Folders hold their notes: a hub per folder, its own index page when it has one.
  const folderOf = (path: string): number => {
    const id = `${path}/index`;
    const title = path.split("/").pop()!.replace(/-/g, " ");
    const i = add(id, title[0].toUpperCase() + title.slice(1), "folder", false);
    const parent = path.split("/").slice(0, -1).join("/");
    if (parent) link(folderOf(parent), i, "contains");
    return i;
  };

  for (const e of Object.values(index)) {
    const i = at.get(e.slug)!;
    for (const l of e.links ?? []) {
      const j = resolve(l);
      if (j < 0 || j === i) continue;
      nodes[i].outs++;
      nodes[j].ins++;
      link(i, j, "link");
    }
    const parts = e.slug.split("/");
    if (parts.length > 1) {
      const path = parts.slice(0, e.slug.endsWith("/index") ? -2 : -1).join("/");
      if (path) link(folderOf(path), i, "contains");
    }
    for (const t of e.tags ?? []) {
      const tid = add(`tags/${t}`, `#${t}`, "tag", false);
      link(tid, i, "tag");
    }
  }

  const edges = [...keyed.values()];
  const adj: number[][] = nodes.map(() => []);
  for (const e of edges) {
    adj[e.a].push(e.b);
    adj[e.b].push(e.a);
  }
  nodes.forEach((n, i) => {
    n.deg = adj[i].length;
    n.r = n.kind === "folder" ? 5 + Math.sqrt(n.deg) * 0.9 : 2.2 + Math.sqrt(n.deg) * 1.25;
  });

  // components
  let comps = 0;
  const sizes: number[] = [];
  for (let s = 0; s < nodes.length; s++) {
    if (nodes[s].comp) continue;
    comps++;
    let size = 0;
    const q = [s];
    nodes[s].comp = comps;
    while (q.length) {
      const u = q.pop()!;
      size++;
      for (const v of adj[u]) if (!nodes[v].comp) ((nodes[v].comp = comps), q.push(v));
    }
    sizes.push(size);
  }
  const bigC = sizes.indexOf(Math.max(...sizes)) + 1;

  // clustering: the share of a node's neighbour pairs that are linked themselves
  const sets = adj.map((a) => new Set(a));
  let cSum = 0;
  let cN = 0;
  adj.forEach((nb, i) => {
    if (nb.length < 2) return;
    let tri = 0;
    for (let x = 0; x < nb.length; x++)
      for (let y = x + 1; y < nb.length; y++) if (sets[nb[x]].has(nb[y])) tri++;
    cSum += tri / ((nb.length * (nb.length - 1)) / 2);
    cN++;
    void i;
  });

  // betweenness (Brandes) and path lengths in one pass of breadth-first searches
  const N = nodes.length;
  const btw = new Float64Array(N);
  let diameter = 0;
  let pathSum = 0;
  let pathN = 0;
  for (let s = 0; s < N; s++) {
    const stack: number[] = [];
    const pred: number[][] = Array.from({ length: N }, () => []);
    const sigma = new Float64Array(N);
    const dist = new Int32Array(N).fill(-1);
    sigma[s] = 1;
    dist[s] = 0;
    const q = [s];
    for (let h = 0; h < q.length; h++) {
      const v = q[h];
      stack.push(v);
      for (const w of adj[v]) {
        if (dist[w] < 0) ((dist[w] = dist[v] + 1), q.push(w));
        if (dist[w] === dist[v] + 1) ((sigma[w] += sigma[v]), pred[w].push(v));
      }
    }
    if (nodes[s].comp === bigC)
      for (const v of q)
        if (v !== s) ((diameter = Math.max(diameter, dist[v])), (pathSum += dist[v]), pathN++);
    const delta = new Float64Array(N);
    while (stack.length) {
      const w = stack.pop()!;
      for (const v of pred[w]) delta[v] += (sigma[v] / sigma[w]) * (1 + delta[w]);
      if (w !== s) btw[w] += delta[w];
    }
  }
  const norm = N > 2 ? 1 / ((N - 1) * (N - 2)) : 1;
  nodes.forEach((n, i) => (n.btw = btw[i] * norm));
  const btwRank = new Map<number, number>();
  nodes
    .map((_, i) => i)
    .sort((a, b) => btw[b] - btw[a])
    .forEach((i, r) => btwRank.set(i, r + 1));

  // hops from the note you came from: the order the network grows in
  const start = at.get(focus) ?? at.get("index") ?? 0;
  const hop = new Int32Array(N).fill(-1);
  hop[start] = 0;
  const q = [start];
  for (let h = 0; h < q.length; h++)
    for (const w of adj[q[h]]) if (hop[w] < 0) ((hop[w] = hop[q[h]] + 1), q.push(w));
  const far = Math.max(...hop) + 1;
  nodes.forEach((n, i) => (n.hop = hop[i] < 0 ? far : hop[i]));

  const bins = [
    [0, 0],
    [1, 1],
    [2, 2],
    [3, 3],
    [4, 7],
    [8, 15],
    [16, 31],
    [32, Infinity],
  ] as const;
  const hist = bins.map(([lo, hi]) => ({
    label: lo === hi ? String(lo) : hi === Infinity ? `${lo}+` : `${lo}–${hi}`,
    lo,
    hi,
    n: nodes.filter((n) => n.deg >= lo && n.deg <= hi).length,
  }));

  return {
    nodes,
    edges,
    adj,
    btwRank,
    stats: {
      folders: nodes.filter((n) => n.kind === "folder").length,
      tags: nodes.filter((n) => n.kind === "tag").length,
      density: N > 1 ? (2 * edges.length) / (N * (N - 1)) : 0,
      avgDeg: N ? (2 * edges.length) / N : 0,
      comps,
      largest: Math.max(...sizes),
      isolates: nodes.filter((n) => n.deg === 0).length,
      clustering: cN ? cSum / cN : 0,
      diameter,
      avgPath: pathN ? pathSum / pathN : 0,
      hist,
    },
  };
}

// ---------- layout: a small force simulation (charge, springs, gravity) ----------

function seed(g: Graph) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  g.nodes.forEach((n, i) => {
    const r = 9 * Math.sqrt(0.5 + i);
    n.x = r * Math.cos(i * golden);
    n.y = r * Math.sin(i * golden);
  });
}

function tick(g: Graph, alpha: number) {
  const ns = g.nodes;
  const N = ns.length;
  for (let i = 0; i < N; i++) {
    const a = ns[i];
    for (let j = i + 1; j < N; j++) {
      const b = ns[j];
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      let d2 = dx * dx + dy * dy;
      if (d2 > 160000) continue;
      if (d2 < 1) ((dx = Math.random() - 0.5), (dy = Math.random() - 0.5), (d2 = 1));
      const f = (-38 * alpha) / d2;
      a.vx += dx * f;
      a.vy += dy * f;
      b.vx -= dx * f;
      b.vy -= dy * f;
    }
  }
  for (const e of g.edges) {
    const a = ns[e.a];
    const b = ns[e.b];
    const dx = b.x + b.vx - a.x - a.vx;
    const dy = b.y + b.vy - a.y - a.vy;
    const l = Math.sqrt(dx * dx + dy * dy) || 1;
    // a folder's notes sit on a shell that widens with how many it holds
    const hub = Math.max(a.deg, b.deg);
    const rest = e.rel === "link" ? 54 : e.rel === "tag" ? 40 : 22 + Math.sqrt(hub) * 2.6;
    const k = ((l - rest) / l) * alpha * (1 / Math.max(1, Math.min(a.deg, b.deg)));
    const bias = a.deg / (a.deg + b.deg || 1);
    b.vx -= dx * k * bias;
    b.vy -= dy * k * bias;
    a.vx += dx * k * (1 - bias);
    a.vy += dy * k * (1 - bias);
  }
  for (const n of ns) {
    const pull = n.deg === 0 ? 0.06 : 0.025;
    n.vx -= n.x * pull * alpha;
    n.vy -= n.y * pull * alpha;
    if (n.fixed) ((n.vx = 0), (n.vy = 0));
    n.vx *= 0.6;
    n.vy *= 0.6;
    n.x += n.vx;
    n.y += n.vy;
  }
}

// ---------- colour ----------

function parse(c: string): RGB {
  c = c.trim();
  const hex = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) h = [...h].map((x) => x + x).join("");
    return [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)) as RGB;
  }
  const m = c.match(/[\d.]+/g);
  return m ? ([+m[0], +m[1], +m[2]] as RGB) : [128, 128, 128];
}
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const css = (c: RGB, a = 1) =>
  `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0}${a < 1 ? ` / ${a.toFixed(3)}` : ""})`;

// ---------- panel ----------

const GLYPH: Record<Kind, string> = {
  // a sheet, ruled: a note
  note: '<path d="M8 6h16l8 8v22H8z"/><path d="M24 6v8h8" class="lo"/><path d="M13 20h14M13 25h14M13 30h9" class="lo"/>',
  // sheets stacked: a folder of notes
  folder:
    '<path d="M6 12h18l4 4h8v20H6z"/><path d="M10 8h14l4 4" class="lo"/><path d="M11 22h20M11 27h20M11 32h12" class="lo"/>',
  // a tag with its eyelet
  tag: '<path d="M6 8h15l14 14-13 13L8 21z"/><circle cx="13" cy="14" r="2.4" class="lo"/>',
};
const glyph = (k: Kind, size = 40) =>
  `<svg class="gsn-gp-glyph" viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true">${GLYPH[k]}</svg>`;
const KIND_LABEL: Record<Kind, string> = { note: "Note", folder: "Folder", tag: "Tag" };

function fmt(v: number, digits = 0) {
  return v.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

// ---------- the view ----------

export interface GraphView {
  destroy(): void;
  /** Clears the selection; false when there was none (the caller may close the tab). */
  escape(): boolean;
}

export function mountGraphView(opts: {
  stage: HTMLElement;
  aside: HTMLElement;
  focus: string;
  open: (slug: string) => void;
}): GraphView {
  const { stage, aside, focus } = opts;
  const view = document.createElement("div");
  view.className = "gsn-graph-view";
  view.innerHTML =
    '<canvas aria-label="Global graph of every note" role="img"></canvas>' +
    '<div class="gsn-graph-hud"><span class="gsn-graph-hud-l">Global graph</span><span class="gsn-graph-hud-r"></span></div>' +
    '<p class="gsn-graph-hint">Drag to pan · scroll to zoom · click a node to select · double-click to open</p>';
  stage.prepend(view);
  const canvas = view.querySelector("canvas")!;
  const hudR = view.querySelector<HTMLElement>(".gsn-graph-hud-r")!;
  const ctx = canvas.getContext("2d")!;

  const panel = document.createElement("section");
  panel.className = "gsn-gp";
  panel.setAttribute("aria-label", "Graph details");
  aside.prepend(panel);

  let g: Graph | null = null;
  let alive = true;
  let raf = 0;
  let alpha = 0;
  let t0 = performance.now();
  let W = 0;
  let H = 0;
  let dpr = 1;
  const cam = { x: 0, y: 0, k: 1 };
  let camTween: { from: typeof cam; to: typeof cam; t: number; dur: number } | null = null;
  let touched = false; // the reader has panned or zoomed: stop refitting on resize
  let hover = -1;
  let hoverAt = 0;
  let selected = -1;
  let selectAt = 0;
  let dim = 0; // 0..1, eased toward (selected >= 0)
  let neighbours = new Set<number>();
  let tab: "network" | "node" | "links" = "network";
  let pal = palette();

  function palette() {
    const cs = getComputedStyle(stage);
    const v = (name: string, fb: string) => cs.getPropertyValue(name).trim() || fb;
    const bg = parse(v("--gsn-bg", "#f3f1ec"));
    const fg = parse(v("--gsn-fg", "#161616"));
    return {
      bg,
      fg,
      muted: parse(v("--gsn-muted", "#5a5853")),
      line: parse(v("--gsn-rule", "#d0cec9")),
      accent: parse(v("--gsn-accent-ink", "#ff973f")),
      sans: v("--gsn-sans", "sans-serif"),
      serif: v("--gsn-serif", "serif"),
      mono: v("--codeFont", "monospace"),
    };
  }

  // ----- geometry -----
  const toScreen = (x: number, y: number): [number, number] => [
    x * cam.k + cam.x,
    y * cam.k + cam.y,
  ];
  const toWorld = (sx: number, sy: number): [number, number] => [
    (sx - cam.x) / cam.k,
    (sy - cam.y) / cam.k,
  ];

  function resize() {
    const r = view.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    if (g && !touched) {
      camTween = null;
      Object.assign(cam, fitCam());
    }
    wake();
  }

  function fitCam(): typeof cam {
    if (!g) return { ...cam };
    let a = Infinity;
    let b = -Infinity;
    let c = Infinity;
    let d = -Infinity;
    for (const n of g.nodes)
      ((a = Math.min(a, n.x)),
        (b = Math.max(b, n.x)),
        (c = Math.min(c, n.y)),
        (d = Math.max(d, n.y)));
    const k = clamp(Math.min((W - 80) / (b - a || 1), (H - 120) / (d - c || 1)), 0.2, 2.4);
    return { k, x: W / 2 - ((a + b) / 2) * k, y: H / 2 - ((c + d) / 2) * k + 10 };
  }

  function flyTo(to: typeof cam, dur = 700) {
    if (reduced()) {
      Object.assign(cam, to);
      return wake();
    }
    camTween = { from: { ...cam }, to, t: performance.now(), dur };
    wake();
  }

  function pick(sx: number, sy: number) {
    if (!g) return -1;
    const [wx, wy] = toWorld(sx, sy);
    let best = -1;
    let bd = Infinity;
    g.nodes.forEach((n, i) => {
      if (performance.now() < t0 + n.born) return;
      const d = Math.hypot(n.x - wx, n.y - wy);
      const reach = n.r + 6 / cam.k;
      if (d < reach && d < bd) ((bd = d), (best = i));
    });
    return best;
  }

  // ----- the loop -----
  function wake() {
    if (!raf && alive) raf = requestAnimationFrame(frame);
  }

  function frame(now: number) {
    raf = 0;
    if (!g) return;
    if (alpha > 0.004) {
      tick(g, alpha);
      alpha *= 0.985;
    }
    if (camTween) {
      const p = clamp((now - camTween.t) / camTween.dur, 0, 1);
      const e = EASE(p);
      cam.x = camTween.from.x + (camTween.to.x - camTween.from.x) * e;
      cam.y = camTween.from.y + (camTween.to.y - camTween.from.y) * e;
      cam.k = camTween.from.k + (camTween.to.k - camTween.from.k) * e;
      if (p >= 1) camTween = null;
    }
    const target = selected >= 0 ? 1 : 0;
    dim += (target - dim) * 0.12;
    if (Math.abs(target - dim) < 0.002) dim = target;
    draw(now);
    const growing = now < t0 + lastBorn + 900;
    const live =
      alpha > 0.004 || camTween || dim !== target || growing || hover >= 0 || selected >= 0;
    if (live && !reduced()) wake();
    else if (live && (alpha > 0.004 || camTween || growing)) wake();
  }
  let lastBorn = 0;

  function draw(now: number) {
    if (!g) return;
    const { nodes, edges } = g;
    const time = now - t0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const reveal = (n: GNode) => (reduced() ? 1 : clamp((time - n.born) / 520, 0, 1));
    const pulse = 0.5 - 0.5 * Math.cos(((now - hoverAt) / 1600) * Math.PI * 2); // 0..1, slow
    const nodeBase = (n: GNode): RGB =>
      n.deg === 0
        ? mix(pal.fg, pal.bg, 0.62)
        : n.kind === "tag"
          ? mix(pal.fg, pal.bg, 0.4)
          : mix(pal.fg, pal.bg, 0.18);
    const faded = (i: number) => selected >= 0 && i !== selected && !neighbours.has(i);

    // edges: hairlines, drawn out from the end that appeared first
    ctx.lineWidth = 1;
    for (const e of edges) {
      const a = nodes[e.a];
      const b = nodes[e.b];
      const [from, to] = a.born <= b.born ? [a, b] : [b, a];
      const p = reduced() ? 1 : clamp((time - from.born - 140) / 620, 0, 1);
      if (p <= 0) continue;
      const [x0, y0] = toScreen(from.x, from.y);
      const [x1, y1] = toScreen(to.x, to.y);
      const xe = x0 + (x1 - x0) * EASE(p);
      const ye = y0 + (y1 - y0) * EASE(p);
      const touchSel = selected >= 0 && (e.a === selected || e.b === selected);
      const touchHover = hover >= 0 && (e.a === hover || e.b === hover);
      let col = e.rel === "link" ? mix(pal.line, pal.fg, 0.35) : pal.line;
      let alphaE = 1;
      if (touchSel) col = mix(pal.accent, pal.bg, 0.15);
      else if (touchHover) col = mix(pal.line, pal.fg, 0.7);
      else if (selected >= 0) alphaE = 1 - 0.75 * dim;
      ctx.strokeStyle = css(col, alphaE);
      ctx.setLineDash(e.rel === "contains" && !touchSel ? [2, 3] : []);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(xe, ye);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // signals: from the selected node out along its edges, slow and staggered
    if (selected >= 0 && !reduced()) {
      const s = nodes[selected];
      const [sx, sy] = toScreen(s.x, s.y);
      g.adj[selected].forEach((j, k) => {
        const ph = ((now - selectAt) / 2200 + k * 0.13) % 1;
        const e = EASE(ph);
        const [tx, ty] = toScreen(nodes[j].x, nodes[j].y);
        ctx.fillStyle = css(pal.accent, Math.sin(ph * Math.PI) * 0.9);
        ctx.beginPath();
        ctx.arc(sx + (tx - sx) * e, sy + (ty - sy) * e, 1.8, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // nodes
    const labels: [number, number, number, string, RGB, number, boolean][] = [];
    nodes.forEach((n, i) => {
      const rv = reveal(n);
      if (rv <= 0) return;
      const [x, y] = toScreen(n.x, n.y);
      if (x < -40 || y < -40 || x > W + 40 || y > H + 40) return;
      const sc = reduced() ? 1 : EASE_OUT_BACK(rv);
      const r = Math.max(1.4, n.r * Math.sqrt(cam.k)) * sc;
      let col = nodeBase(n);
      let a = 1;
      if (faded(i)) a = 1 - 0.7 * dim;
      if (i === hover && i !== selected) col = mix(col, pal.accent, 0.28 + 0.32 * pulse);
      if (i === selected) col = pal.accent;

      // the birth flash: a ring that opens once as the node arrives
      if (rv < 1 && !reduced()) {
        ctx.strokeStyle = css(pal.fg, (1 - rv) * 0.25);
        ctx.beginPath();
        ctx.arc(x, y, r + 10 * rv, 0, Math.PI * 2);
        ctx.stroke();
      }
      // hover: a faint accent ping, once per beat
      if (i === hover && !reduced()) {
        const ph = ((now - hoverAt) / 1600) % 1;
        ctx.strokeStyle = css(pal.accent, (1 - ph) * 0.35);
        ctx.beginPath();
        ctx.arc(x, y, r + 3 + 14 * EASE(ph), 0, Math.PI * 2);
        ctx.stroke();
      }
      // selection: two rings out on select, then a slow sonar
      if (i === selected && !reduced()) {
        for (const off of [0, 380]) {
          const ph = ((now - selectAt - off) / 2400) % 1;
          if (now - selectAt - off < 0) continue;
          ctx.strokeStyle = css(pal.accent, (1 - ph) * 0.45);
          ctx.beginPath();
          ctx.arc(x, y, r + 4 + 26 * EASE(ph), 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      if (n.kind === "folder") {
        ctx.fillStyle = css(pal.bg, a);
        ctx.strokeStyle = css(col, a);
        ctx.lineWidth = i === selected ? 1.6 : 1.2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = css(col, a);
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1.2, r * 0.32), 0, Math.PI * 2);
        ctx.fill();
      } else if (n.kind === "tag") {
        ctx.fillStyle = css(pal.bg, a);
        ctx.strokeStyle = css(col, a);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = css(col, a);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (neighbours.has(i) && dim > 0) {
        ctx.strokeStyle = css(mix(pal.accent, pal.fg, 0.5), dim * 0.7);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, r + 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.lineWidth = 1;

      const hub = n.kind === "folder" || n.deg >= 6;
      const show =
        i === hover || i === selected || neighbours.has(i) || (hub && cam.k > 0.45) || cam.k > 1.7;
      if (show) {
        const strong = i === hover || i === selected;
        const la = strong
          ? 1
          : neighbours.has(i)
            ? 0.95
            : clamp((cam.k - (hub ? 0.45 : 1.7)) * 2.5, 0, 0.85) * (faded(i) ? 1 - 0.8 * dim : 1);
        labels.push([
          x,
          y + r + 12,
          la * rv,
          n.title,
          strong && i === selected ? pal.accent : strong ? pal.fg : pal.muted,
          n.kind === "folder" ? 1 : 0,
          strong,
        ]);
      }
    });

    // labels last, on a halo of the ground colour so lines never cross the words
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    for (const [x, y, la, text, col, serif, strong] of labels) {
      if (la <= 0.02) continue;
      ctx.font = serif
        ? `italic 400 ${strong ? 16 : 14}px ${pal.serif}`
        : `${strong ? 500 : 400} ${strong ? 12 : 11}px ${pal.sans}`;
      const t = text.length > 34 ? text.slice(0, 33) + "…" : text;
      ctx.strokeStyle = css(pal.bg, la * 0.9);
      ctx.lineWidth = 3;
      ctx.strokeText(t, x, y);
      ctx.fillStyle = css(col, la);
      ctx.fillText(t, x, y);
    }
    ctx.lineWidth = 1;
  }

  // ----- panel -----
  function setTab(next: typeof tab) {
    tab = next;
    renderPanel();
  }

  function renderPanel() {
    if (!g) {
      panel.innerHTML = '<p class="gsn-gp-loading">Reading the network…</p>';
      return;
    }
    const sel = selected >= 0 ? g.nodes[selected] : null;
    if (!sel && tab !== "network") tab = "network";
    const tabBtn = (id: typeof tab, label: string, disabled = false) =>
      `<button type="button" role="tab" data-gp-tab="${id}" aria-selected="${tab === id}"${disabled ? " disabled" : ""}>${label}</button>`;
    const head = `<div class="gsn-gp-tabs" role="tablist">${tabBtn("node", "Node", !sel)}${tabBtn("links", "Links", !sel)}${tabBtn("network", "Network")}<span class="gsn-gp-ink" aria-hidden="true"></span></div>`;
    let body = "";
    let i = 0;
    const row = (html: string) => `<div class="gsn-gp-in" style="--i:${i++}">${html}</div>`;

    if (tab === "network") {
      const s = g.stats;
      const notes = g.nodes.filter((n) => n.page).length;
      const tile = (label: string, value: number, digits = 0, suffix = "") =>
        `<div class="gsn-gp-tile"><span class="gsn-gp-k">${label}</span><span class="gsn-gp-v" data-count="${value}" data-digits="${digits}">${fmt(0, digits)}</span>${suffix ? `<span class="gsn-gp-u">${suffix}</span>` : ""}</div>`;
      body += row(
        `<h3 class="gsn-gp-title">Network</h3><p class="gsn-gp-sub">${fmt(notes)} notes · ${s.folders} folders · ${s.tags} tags</p>`,
      );
      body += row(
        `<div class="gsn-gp-tiles">${tile("Nodes", g.nodes.length)}${tile("Edges", g.edges.length)}${tile("Avg degree", s.avgDeg, 2)}${tile("Density", s.density * 100, 2, "%")}${tile("Clustering", s.clustering, 3)}${tile("Components", s.comps)}${tile("Diameter", s.diameter)}${tile("Avg path", s.avgPath, 2)}</div>`,
      );
      const max = Math.max(...s.hist.map((h) => h.n), 1);
      const selBin = sel ? s.hist.findIndex((h) => sel.deg >= h.lo && sel.deg <= h.hi) : -1;
      const bw = 100 / s.hist.length;
      const bars = s.hist
        .map((h, k) => {
          const hh = (h.n / max) * 56;
          const y = 60 - hh;
          return `<g class="gsn-gp-bar${k === selBin ? " on" : ""}" data-tip="degree ${h.label} · ${h.n} node${h.n === 1 ? "" : "s"}" style="--i:${k}"><rect class="hit" x="${k * bw}" y="0" width="${bw}" height="60"/><path d="M${k * bw + 1} 60V${y + Math.min(2, hh)}q0 -2 2 -2h${bw - 6}q2 0 2 2V60z"/></g>`;
        })
        .join("");
      body += row(
        `<div class="gsn-gp-sect"><span class="gsn-gp-k">Degree</span><span class="gsn-gp-tip" aria-live="polite">nodes per bin</span></div>` +
          `<svg class="gsn-gp-hist" viewBox="0 0 100 60" preserveAspectRatio="none" role="img" aria-label="Degree distribution">${bars}</svg>` +
          `<div class="gsn-gp-axis">${s.hist.map((h) => `<span>${h.label}</span>`).join("")}</div>`,
      );
      const hubs = g.nodes
        .map((n, k) => [n, k] as const)
        .sort((a, b) => b[0].deg - a[0].deg)
        .slice(0, 6);
      const top = hubs[0]?.[0].deg || 1;
      body += row(
        `<div class="gsn-gp-sect"><span class="gsn-gp-k">Hubs</span><span class="gsn-gp-tip">by degree</span></div><ol class="gsn-gp-hubs">${hubs
          .map(
            ([n, k], r) =>
              `<li style="--i:${r}"><button type="button" data-gp-select="${k}"><span class="t">${esc(n.title)}</span><span class="m" style="--w:${(n.deg / top).toFixed(3)}"></span><span class="d">${n.deg}</span></button></li>`,
          )
          .join("")}</ol>`,
      );
      body += row(
        `<p class="gsn-gp-note">${s.isolates} isolated · largest component ${s.largest} of ${g.nodes.length}</p>`,
      );
    } else if (sel) {
      const k = selected;
      if (tab === "node") {
        const path = sel.page ? `/${sel.id.replace(/\/index$/, "/")}` : "no page";
        const desc = sel.desc
          ? esc(sel.desc.length > 260 ? sel.desc.slice(0, 259).trimEnd() + "…" : sel.desc)
          : `<span class="gsn-gp-dim">No text yet.</span>`;
        body += row(
          `<div class="gsn-gp-id">${glyph(sel.kind)}<div><h3 class="gsn-gp-title">${esc(sel.title)}</h3><p class="gsn-gp-sub">${KIND_LABEL[sel.kind]} · ${esc(path)}</p></div></div>`,
        );
        body += row(`<p class="gsn-gp-desc">${desc}</p>`);
        if (sel.tags.length)
          body += row(
            `<div class="gsn-gp-tags">${sel.tags.map((t) => `<span>#${esc(t)}</span>`).join("")}</div>`,
          );
        const rank = g.btwRank.get(k) ?? 0;
        const compSize = g.nodes.filter((n) => n.comp === sel.comp).length;
        body += row(
          `<div class="gsn-gp-tiles">` +
            `<div class="gsn-gp-tile"><span class="gsn-gp-k">Degree</span><span class="gsn-gp-v" data-count="${sel.deg}" data-digits="0">0</span></div>` +
            `<div class="gsn-gp-tile"><span class="gsn-gp-k">Links out · in</span><span class="gsn-gp-v">${sel.outs} · ${sel.ins}</span></div>` +
            `<div class="gsn-gp-tile"><span class="gsn-gp-k">Betweenness</span><span class="gsn-gp-v" data-count="${sel.btw * 100}" data-digits="2">0</span><span class="gsn-gp-u">%</span></div>` +
            `<div class="gsn-gp-tile"><span class="gsn-gp-k">Rank</span><span class="gsn-gp-v">#${rank}</span><span class="gsn-gp-u">of ${g.nodes.length}</span></div>` +
            `<div class="gsn-gp-tile wide"><span class="gsn-gp-k">Component</span><span class="gsn-gp-v" data-count="${compSize}" data-digits="0">0</span><span class="gsn-gp-u">nodes reachable</span></div>` +
            `</div>`,
        );
        body += row(
          `<div class="gsn-gp-actions">${sel.page ? `<button type="button" class="gsn-gp-open" data-gp-open="${esc(sel.id)}">Open note <span aria-hidden="true">→</span></button>` : ""}<button type="button" class="gsn-gp-clear" data-gp-clear>Clear</button></div>`,
        );
      } else {
        const rel = (j: number) => {
          const e = g!.edges.find((e) => (e.a === k && e.b === j) || (e.b === k && e.a === j))!;
          if (e.rel === "contains") return e.a === k ? "contains" : "in folder";
          if (e.rel === "tag") return e.a === k ? "tags" : "tagged";
          return e.a === k ? "links to" : "linked from";
        };
        const list = [...g.adj[k]].sort((a, b) => g!.nodes[b].deg - g!.nodes[a].deg);
        body += row(
          `<div class="gsn-gp-sect"><span class="gsn-gp-k">Linked connections</span><span class="gsn-gp-tip">${list.length}</span></div>`,
        );
        body += row(
          list.length
            ? `<ul class="gsn-gp-links">${list
                .map(
                  (j, r) =>
                    `<li style="--i:${Math.min(r, 14)}"><button type="button" data-gp-select="${j}">${glyph(g!.nodes[j].kind, 18)}<span class="t">${esc(g!.nodes[j].title)}</span><span class="r">${rel(j)}</span></button></li>`,
                )
                .join("")}</ul>`
            : `<p class="gsn-gp-note">Nothing links here yet.</p>`,
        );
      }
    }

    panel.innerHTML = head + `<div class="gsn-gp-body" data-tab="${tab}">${body}</div>`;
    moveInk();
    countUp();
  }

  function moveInk() {
    const ink = panel.querySelector<HTMLElement>(".gsn-gp-ink");
    const on = panel.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!ink || !on) return;
    ink.style.transform = `translateX(${on.offsetLeft}px)`;
    ink.style.width = `${on.offsetWidth}px`;
  }

  function countUp() {
    const els = panel.querySelectorAll<HTMLElement>("[data-count]");
    const start = performance.now();
    const dur = reduced() ? 0 : 900;
    const step = (now: number) => {
      const p = dur ? clamp((now - start) / dur, 0, 1) : 1;
      els.forEach((el, k) => {
        const local = clamp(p * 1.25 - k * 0.04, 0, 1);
        el.textContent = fmt(+el.dataset.count! * EASE(local), +(el.dataset.digits ?? 0));
      });
      if (p < 1 && alive) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function select(i: number, fly: boolean) {
    if (!g) return;
    selected = i;
    selectAt = performance.now();
    neighbours = new Set(i >= 0 ? g.adj[i] : []);
    if (i >= 0) {
      tab = tab === "links" ? "links" : "node";
      if (fly) {
        touched = true;
        const n = g.nodes[i];
        const k = Math.max(cam.k, 1.1);
        flyTo({ k, x: W / 2 - n.x * k, y: H / 2 - n.y * k });
      }
    } else tab = "network";
    hudR.textContent = i >= 0 ? `selected · ${g.nodes[i].title}` : "";
    renderPanel();
    wake();
  }

  // ----- input -----
  let drag: { i: number; x: number; y: number; moved: boolean; cx: number; cy: number } | null =
    null;

  const local = (e: PointerEvent | WheelEvent | MouseEvent): [number, number] => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  const onMove = (e: PointerEvent) => {
    const [x, y] = local(e);
    if (drag) {
      if (Math.hypot(x - drag.x, y - drag.y) > 3) drag.moved = true;
      if (!drag.moved) return;
      if (drag.i >= 0 && g) {
        const n = g.nodes[drag.i];
        const [wx, wy] = toWorld(x, y);
        n.x = wx;
        n.y = wy;
        n.fixed = true;
        alpha = Math.max(alpha, 0.25);
      } else {
        touched = true;
        cam.x = drag.cx + (x - drag.x);
        cam.y = drag.cy + (y - drag.y);
        camTween = null;
      }
      wake();
      return;
    }
    const h = pick(x, y);
    if (h !== hover) {
      hover = h;
      hoverAt = performance.now();
      canvas.style.cursor = h >= 0 ? "pointer" : "grab";
      hudR.textContent =
        h >= 0 && g
          ? `${g.nodes[h].title} · degree ${g.nodes[h].deg}`
          : selected >= 0 && g
            ? `selected · ${g.nodes[selected].title}`
            : "";
      wake();
    }
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const [x, y] = local(e);
    drag = { i: pick(x, y), x, y, moved: false, cx: cam.x, cy: cam.y };
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = drag.i >= 0 ? "grabbing" : "grabbing";
  };
  const onUp = (e: PointerEvent) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    canvas.style.cursor = hover >= 0 ? "pointer" : "grab";
    if (d.i >= 0 && g) g.nodes[d.i].fixed = false;
    if (d.moved) return;
    // a click: select what is under it, or clear on empty canvas
    void e;
    select(d.i, false);
  };
  const onLeave = () => {
    if (drag) return;
    hover = -1;
    hudR.textContent = selected >= 0 && g ? `selected · ${g.nodes[selected].title}` : "";
    wake();
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    touched = true;
    const [x, y] = local(e);
    const k = clamp(cam.k * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015)), 0.15, 6);
    cam.x = x - ((x - cam.x) * k) / cam.k;
    cam.y = y - ((y - cam.y) * k) / cam.k;
    cam.k = k;
    camTween = null;
    wake();
  };
  const onDbl = (e: MouseEvent) => {
    const [x, y] = local(e);
    const i = pick(x, y);
    if (i >= 0 && g?.nodes[i].page) opts.open(g.nodes[i].id);
    else if (i < 0) flyTo(fitCam());
  };
  const onPanel = (e: Event) => {
    const t = e.target as Element;
    const tabEl = t.closest<HTMLElement>("[data-gp-tab]");
    if (tabEl && !(tabEl as HTMLButtonElement).disabled)
      return setTab(tabEl.dataset.gpTab as typeof tab);
    const s = t.closest<HTMLElement>("[data-gp-select]");
    if (s) return select(+s.dataset.gpSelect!, true);
    const o = t.closest<HTMLElement>("[data-gp-open]");
    if (o) return opts.open(o.dataset.gpOpen!);
    if (t.closest("[data-gp-clear]")) return select(-1, false);
  };
  const onPanelHover = (e: Event) => {
    const bar = (e.target as Element).closest<SVGGElement>(".gsn-gp-bar");
    const tip = panel.querySelector<HTMLElement>(".gsn-gp-sect .gsn-gp-tip");
    if (tip && panel.querySelector(".gsn-gp-hist")?.contains(e.target as Node))
      tip.textContent = bar?.dataset.tip ?? "nodes per bin";
    const s = (e.target as Element).closest<HTMLElement>("[data-gp-select]");
    const h = s ? +s.dataset.gpSelect! : -1;
    if (h !== hover && (s || hover >= 0)) {
      hover = h;
      hoverAt = performance.now();
      wake();
    }
  };
  const onTheme = () => {
    requestAnimationFrame(() => {
      pal = palette();
      wake();
    });
  };

  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("dblclick", onDbl);
  panel.addEventListener("click", onPanel);
  panel.addEventListener("pointerover", onPanelHover);
  document.addEventListener("themechange", onTheme);
  const ro = new ResizeObserver(resize);
  ro.observe(view);
  resize();
  renderPanel();

  fetchData
    .then((index) => {
      if (!alive) return;
      g = build(index, focus);
      seed(g);
      // settle most of the layout before the first frame, so the growth reads as growth
      for (let k = 0, a = 1; k < 160; k++, a *= 0.985) tick(g, a);
      alpha = 0.22;
      const jitter = () => Math.random() * 60;
      g.nodes.forEach((n) => (n.born = n.hop * 170 + jitter()));
      lastBorn = Math.max(...g.nodes.map((n) => n.born));
      Object.assign(cam, fitCam());
      // start a little closer and pull back as it grows
      const fit = { ...cam };
      if (!reduced()) {
        cam.k = fit.k * 1.6;
        const start = g.nodes.find((n) => n.hop === 0)!;
        cam.x = W / 2 - start.x * cam.k;
        cam.y = H / 2 - start.y * cam.k;
        flyTo(fit, 1800);
      }
      t0 = performance.now();
      renderPanel();
      wake();
    })
    .catch(() => {
      panel.innerHTML = '<p class="gsn-gp-loading">The network could not be read.</p>';
    });

  return {
    escape() {
      if (selected < 0) return false;
      select(-1, false);
      return true;
    },
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("themechange", onTheme);
      view.remove();
      panel.remove();
    },
  };
}
