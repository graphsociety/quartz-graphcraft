// Fig. 0: a self-assembling nanoparticle network rising out of a gel reservoir in an open dish,
// drawn as an engraving: stippled spheres, beaded filaments, a hatched glass wall. Everything is
// generated here, at build time, from one seed, so the drawing and its read-out agree: the
// numbers printed beside it are counted off the graph that was drawn.
// Energy runs up from the gel and forks through every filament (CSS, home.scss); the only
// colour on the sheet.

const SEED = 0x2b;

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(SEED);
const f1 = (n: number) => Math.round(n * 10) / 10;

// ── The dish ────────────────────────────────────────────────────────────────
// Oblique view: circles become ellipses of ry/rx = 0.32; heights stand straight up.

const CX = 340;
const RX = 232;
const RY = 74;
const RIM = 418; // top of the wall
const BASE = 486; // bottom of the wall
const GEL = 436; // gel level, below the rim
const IN_RX = 221;
const IN_RY = 69;

/** Front half of an ellipse, left to right, through its lowest point. */
const front = (cy: number, rx = RX, ry = RY) =>
  `M${CX - rx} ${cy}A${rx} ${ry} 0 0 0 ${CX + rx} ${cy}`;

// The wall: vertical hatching, even in angle round the dish, so it closes up at the sides as a
// turned surface does. Light comes from the upper left: the left of the wall loses lines.
const wallHatch = (() => {
  let d = "";
  const N = 150;
  for (let i = 1; i < N; i++) {
    const th = (i / N) * Math.PI;
    // lit on the left: there the hatch thins out to every third line, and stops short
    const lit = Math.max(0, Math.cos(th - 0.55));
    if (i % 3 !== 0 && rand() < lit * 0.95) continue;
    // the far edge foreshortens: keep it from closing up into a solid band
    if (i > N * 0.9 && i % 2) continue;
    const x = CX - RX * Math.cos(th);
    const s = RY * Math.sin(th);
    const top = RIM + s + 3 + lit * lit * 26;
    const bottom = BASE + s - 3;
    d += `M${f1(x)} ${f1(top)}V${f1(bottom)}`;
  }
  return d;
})();

/** Points scattered as zero-length round-capped strokes: one path, many dots. */
const dots = (pts: [number, number][]) => pts.map(([x, y]) => `M${f1(x)} ${f1(y)}h0`).join("");

// The gel's suspended particles, seen through its surface: thicker towards the back wall.
const gelDots = (() => {
  const pts: [number, number][] = [];
  while (pts.length < 900) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand());
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    // back (y < 0) twice as dense; edges denser than the middle
    if (rand() > (y < 0 ? 0.9 : 0.45) * (0.4 + 0.6 * r)) continue;
    pts.push([CX + x * (IN_RX - 6), GEL + y * (IN_RY - 5)]);
  }
  return dots(pts);
})();

// ── The network ─────────────────────────────────────────────────────────────
// Grown, not placed: roots on the gel surface, each new particle joining a near one above it,
// then a few cross-links that close loops. World: x across, y into the page, z up.

type Node = { x: number; y: number; z: number; r: number; parent: number; depth: number };

const ROOTS = 4;
const nodes: Node[] = [
  { x: -96, y: 10, z: 0, r: 9, parent: -1, depth: 0 },
  { x: -8, y: -18, z: 0, r: 11, parent: -1, depth: 0 },
  { x: 70, y: 22, z: 0, r: 8, parent: -1, depth: 0 },
  { x: 140, y: -6, z: 0, r: 7, parent: -1, depth: 0 },
];
const dist = (a: Node, b: { x: number; y: number; z: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y, (a.z - b.z) * 0.9);

for (let tries = 0; nodes.length < 78 && tries < 8000; tries++) {
  const p = Math.floor(rand() ** 0.85 * nodes.length);
  const parent = nodes[p]!;
  const step = 26 + rand() * 22;
  const a = rand() * Math.PI * 2;
  const up = 0.45 + rand() * 0.55;
  const c = {
    x: parent.x + Math.cos(a) * step * (1 - up * 0.6),
    y: parent.y + Math.sin(a) * step * 0.5,
    z: parent.z + step * up,
  };
  if (Math.abs(c.x) > 215 - c.z * 0.25 || Math.abs(c.y) > 64 || c.z > 300) continue;
  if (nodes.some((n) => dist(n, c) < 25)) continue;
  const big = rand();
  nodes.push({ ...c, r: 2.5 + big * big * 12, parent: p, depth: parent.depth + 1 });
}

const edges: [number, number][] = nodes.flatMap((n, i) =>
  n.parent >= 0 ? [[n.parent, i] as [number, number]] : [],
);
const linked = new Set(edges.map(([a, b]) => `${Math.min(a, b)}:${Math.max(a, b)}`));
nodes.forEach((n, i) => {
  const near = nodes
    .map((m, j) => [j, dist(n, m)] as const)
    .filter(([j, d]) => j !== i && d < 52)
    .sort((a, b) => a[1] - b[1]);
  for (const [j] of near.slice(0, 2)) {
    const key = `${Math.min(i, j)}:${Math.max(i, j)}`;
    if (linked.has(key) || rand() > 0.36) continue;
    linked.add(key);
    edges.push([i, j]);
  }
});

const screen = (n: { x: number; y: number; z: number }) => ({
  sx: CX + n.x + n.y * 0.25,
  sy: GEL - n.z - n.y * 0.32,
});

// Each filament bows a little, the same way whichever end it is drawn from.
const bow = new Map<string, number>();
const curve = (a: number, b: number) => {
  const key = `${Math.min(a, b)}:${Math.max(a, b)}`;
  if (!bow.has(key)) bow.set(key, (rand() - 0.5) * 0.36);
  const k = bow.get(key)! * (a < b ? 1 : -1);
  const p = screen(nodes[a]!);
  const q = screen(nodes[b]!);
  const mx = (p.sx + q.sx) / 2 - (q.sy - p.sy) * k;
  const my = (p.sy + q.sy) / 2 + (q.sx - p.sx) * k;
  return { p, q, mx, my };
};
const at = (c: ReturnType<typeof curve>, t: number) => ({
  x: (1 - t) ** 2 * c.p.sx + 2 * (1 - t) * t * c.mx + t * t * c.q.sx,
  y: (1 - t) ** 2 * c.p.sy + 2 * (1 - t) * t * c.my + t * t * c.q.sy,
});
const qlen = (c: ReturnType<typeof curve>) => {
  let len = 0;
  let prev = at(c, 0);
  for (let t = 0.1; t <= 1.0001; t += 0.1) {
    const next = at(c, t);
    len += Math.hypot(next.x - prev.x, next.y - prev.y);
    prev = next;
  }
  return len;
};

// Filaments: a fine line, beaded with particles too small to draw as spheres. Each is filed
// under the hop at which it forms (the deeper of its two ends), so the drawing can assemble
// itself on load in the order the network grew.
const height = Math.max(...nodes.map((n) => n.depth));
const stages = Array.from({ length: height + 1 }, () => ({
  filament: "",
  beads: [] as [number, number][],
}));
for (const [a, b] of edges) {
  const c = curve(a, b);
  const stage = stages[Math.max(nodes[a]!.depth, nodes[b]!.depth)]!;
  stage.filament += `M${f1(c.p.sx)} ${f1(c.p.sy)}Q${f1(c.mx)} ${f1(c.my)} ${f1(c.q.sx)} ${f1(c.q.sy)}`;
  const n = Math.floor(qlen(c) / 6.5);
  for (let i = 1; i < n; i++) {
    const pt = at(c, i / n);
    stage.beads.push([pt.x + (rand() - 0.5) * 1.6, pt.y + (rand() - 0.5) * 1.6]);
  }
}
const filaments = stages.map((st, d) => ({ d, filament: st.filament, beads: dots(st.beads) }));

// Spheres, back to front, each stippled for light from the upper left.
const L = (() => {
  const v = [-0.5, -0.62, 0.6];
  const m = Math.hypot(...v);
  return v.map((c) => c / m) as [number, number, number];
})();
const spheres = nodes
  .map((n, i) => ({ ...screen(n), r: n.r, y: n.y, depth: n.depth, i }))
  .sort((a, b) => b.y - a.y)
  .map(({ sx, sy, r, depth, i }) => {
    const pts: [number, number][] = [];
    const count = Math.round(r * r * 3.4);
    for (let k = 0; k < count; k++) {
      const a = rand() * Math.PI * 2;
      const rr = Math.sqrt(rand()) * 0.94;
      const u = Math.cos(a) * rr;
      const v = Math.sin(a) * rr;
      const w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const lit = Math.max(0, u * L[0] + v * L[1] + w * L[2]);
      if (rand() > (1 - lit) ** 1.35) continue;
      pts.push([sx + u * r, sy + v * r]);
    }
    return { sx, sy, r, depth, at: i, d: dots(pts) };
  });

// Energy: one wavefront, released from the gel at every root, that runs out along every
// filament at a constant speed and forks at each particle it reaches. Arrival times are
// shortest paths over the drawn graph (cross-links included), so where two fronts meet round a
// loop the later one simply runs on into a particle already lit. Each filament carries its
// pulse from the end the front reaches first; each particle flares as the front arrives.
// The whole cycle repeats every PERIOD seconds (home.scss keyframes assume it).
export const PERIOD = 16;
const SPREAD = 5.2; // seconds for the front to reach the farthest particle
const edgeLen = new Map<string, number>();
const adj = nodes.map(() => [] as [number, number][]);
for (const [a, b] of edges) {
  const len = qlen(curve(a, b));
  edgeLen.set(`${Math.min(a, b)}:${Math.max(a, b)}`, len);
  adj[a]!.push([b, len]);
  adj[b]!.push([a, len]);
}
// Roots fire a beat apart, so the gel reads as a source rather than a switch.
const ROOT_LAG = [0, 0.35, 0.7, 0.2];
const reach = nodes.map((_, i) => (i < ROOTS ? ROOT_LAG[i]! * 120 : Infinity)); // in px
{
  const done = new Set<number>();
  while (done.size < nodes.length) {
    let u = -1;
    reach.forEach((d, i) => {
      if (!done.has(i) && (u < 0 || d < reach[u]!)) u = i;
    });
    if (!Number.isFinite(reach[u]!)) break;
    done.add(u);
    for (const [v, len] of adj[u]!) reach[v] = Math.min(reach[v]!, reach[u]! + len);
  }
}
const SPEED = Math.max(...reach.filter(Number.isFinite)) / SPREAD; // px per second
const arrive = reach.map((d) => (Number.isFinite(d) ? d / SPEED : 0));
const sec = (t: number) => `${Math.round(t * 100) / 100}s`;

// The three highest tips' routes stay drawn, fine, when motion is reduced.
const tips = nodes
  .map((n, i) => [i, n] as const)
  .filter(([i]) => !nodes.some((m) => m.parent === i))
  .sort((a, b) => b[1].z - a[1].z)
  .slice(0, 3)
  .map(([i]) => i);
const mainRoute = new Set<string>();
for (const tip of tips)
  for (let i = tip; nodes[i]!.parent >= 0; i = nodes[i]!.parent) {
    const p = nodes[i]!.parent;
    mainRoute.add(`${Math.min(i, p)}:${Math.max(i, p)}`);
  }

const energy = edges.map(([a, b]) => {
  const [from, to] = arrive[a]! <= arrive[b]! ? [a, b] : [b, a];
  const c = curve(from, to);
  const key = `${Math.min(a, b)}:${Math.max(a, b)}`;
  return {
    d: `M${f1(c.p.sx)} ${f1(c.p.sy)}Q${f1(c.mx)} ${f1(c.my)} ${f1(c.q.sx)} ${f1(c.q.sy)}`,
    delay: sec(arrive[from]!),
    main: mainRoute.has(key),
  };
});
const travel = Math.ceil(SPEED * PERIOD); // how far a pulse would run in one cycle

// Callout anchors.
const leftmost = nodes
  .filter((n) => n.z > 120)
  .reduce((a, b) => (screen(a).sx < screen(b).sx ? a : b));
const leftAnchor = screen(leftmost);
const leftEdge = { x: leftAnchor.sx - leftmost.r - 3, y: leftAnchor.sy };
// halfway along the first signal route's second hop
const signalAt = (() => {
  const route: number[] = [];
  for (let i = tips[0]!; i >= 0; i = nodes[i]!.parent) route.unshift(i);
  const k = Math.min(route.length - 2, Math.floor(route.length / 2));
  const c = curve(route[k]!, route[k + 1]!);
  return at(c, 0.5);
})();
const roots = nodes.slice(0, ROOTS).map(screen);

export const SpecimenFigure = ({ labelledBy }: { labelledBy: string }) => (
  <svg
    class="gs-specimen-svg"
    style={`--hops:${height};--period:${PERIOD}s;--travel:${travel}`}
    viewBox="0 0 720 640"
    role="img"
    aria-labelledby={labelledBy}
    focusable="false"
  >
    <defs>
      <filter id="gs-specimen-glow" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="2.4" />
      </filter>
      <clipPath id="gs-specimen-well">
        <ellipse cx={CX} cy={RIM + 3} rx={IN_RX} ry={IN_RY} />
      </clipPath>
    </defs>

    {/* Construction: the dome the network is drawn inside, and its registration marks. */}
    <g class="gs-sp-guide">
      <path d={`M${CX - 290} ${GEL - 10}A290 290 0 0 1 ${CX + 290} ${GEL - 10}`} />
      <path d={`M${CX} ${GEL - 318}v16M${CX - 8} ${GEL - 310}h16`} />
      <path d={`M${CX - 206} ${GEL - 214}v12M${CX - 212} ${GEL - 208}h12`} />
      <path d={`M${CX + 206} ${GEL - 214}v12M${CX + 200} ${GEL - 208}h12`} />
    </g>

    {/* The dish. */}
    <g class="gs-sp-dish">
      <path class="gs-sp-hatch" d={wallHatch} />
      <g clip-path="url(#gs-specimen-well)">
        <ellipse class="gs-sp-thin" cx={CX} cy={GEL} rx={IN_RX - 1} ry={IN_RY - 1} />
        <path class="gs-sp-stipple" d={gelDots} />
      </g>
      <ellipse cx={CX} cy={RIM} rx={RX} ry={RY} />
      <ellipse class="gs-sp-thin" cx={CX} cy={RIM + 3} rx={IN_RX} ry={IN_RY} />
      <path d={`${front(BASE)}M${CX - RX} ${RIM}V${BASE}M${CX + RX} ${RIM}V${BASE}`} />
      <path class="gs-sp-thin" d={front(BASE - 5, RX - 3, RY - 2)} />
    </g>

    {/* The network: where it meets the gel, then the network. */}
    <g class="gs-sp-foot">
      {roots.map((r) => (
        <ellipse cx={f1(r.sx)} cy={f1(r.sy + 2)} rx="22" ry="6.5" />
      ))}
    </g>
    <g class="gs-sp-source" aria-hidden="true">
      {roots.map((r, i) => (
        <ellipse
          cx={f1(r.sx)}
          cy={f1(r.sy + 2)}
          rx="22"
          ry="6.5"
          style={`--delay:${sec(arrive[i]!)}`}
        />
      ))}
    </g>
    <g class="gs-sp-net">
      {filaments.map((f) => (
        <g class="gs-sp-grow" style={`--hop:${f.d}`}>
          <path class="gs-sp-filament" d={f.filament} />
          <path class="gs-sp-bead" d={f.beads} />
        </g>
      ))}
      <g class="gs-sp-energy" aria-hidden="true">
        <g class="gs-sp-glow" filter="url(#gs-specimen-glow)">
          {energy.map((e) => (
            <path d={e.d} style={`--delay:${e.delay}`} />
          ))}
        </g>
        <g class="gs-sp-core">
          {energy.map((e) => (
            <path class={e.main ? "gs-sp-main" : undefined} d={e.d} style={`--delay:${e.delay}`} />
          ))}
        </g>
      </g>
      {spheres.map((s) => (
        <g class="gs-sp-grow gs-sp-particle" style={`--hop:${s.depth}`}>
          <circle cx={f1(s.sx)} cy={f1(s.sy)} r={f1(s.r)} />
          <path class="gs-sp-stipple" d={s.d} />
        </g>
      ))}
      <g class="gs-sp-flare" aria-hidden="true">
        {spheres.map((s) => (
          <circle
            cx={f1(s.sx)}
            cy={f1(s.sy)}
            r={f1(s.r + 0.6)}
            style={`--delay:${sec(arrive[s.at]!)}`}
          />
        ))}
      </g>
    </g>

    {/* Dimensions. */}
    <g class="gs-sp-dim">
      <path
        d={`M${CX - RX - 30} ${RIM}V${BASE}M${CX - RX - 36} ${RIM}h12M${CX - RX - 36} ${BASE}h12`}
      />
      <path
        d={`M${CX - RX} ${BASE + RY + 30}H${CX + RX}M${CX - RX} ${BASE + RY + 22}v16M${CX + RX} ${BASE + RY + 22}v16`}
      />
      <path
        class="gs-sp-guide"
        d={`M${CX - RX} ${BASE + 6}V${BASE + RY + 18}M${CX + RX} ${BASE + 6}V${BASE + RY + 18}`}
      />
    </g>
    <g class="gs-sp-num">
      <text x={CX - RX - 42} y={(RIM + BASE) / 2 + 4} text-anchor="end">
        h
      </text>
      <text x={CX} y={BASE + RY + 54} text-anchor="middle">
        ⌀ 60 mm
      </text>
    </g>

    {/* Callouts. */}
    <g class="gs-sp-leader">
      <path
        d={`M${f1(leftEdge.x)} ${f1(leftEdge.y)}L${f1(leftEdge.x - 40)} ${f1(leftEdge.y - 40)}H20`}
      />
      <circle cx={f1(leftEdge.x)} cy={f1(leftEdge.y)} r="2" />
      <path d={`M${CX + 168} ${GEL + 28}L612 ${GEL + 74}H712`} />
      <circle cx={CX + 168} cy={GEL + 28} r="2" />
      <path
        d={`M${f1(signalAt.x + 3)} ${f1(signalAt.y - 3)}L${f1(signalAt.x + 50)} ${f1(signalAt.y - 50)}H712`}
      />
      <circle cx={f1(signalAt.x)} cy={f1(signalAt.y)} r="2" />
    </g>
    <g class="gs-sp-label">
      <text x="20" y={f1(leftEdge.y - 70)}>
        <tspan x="20">self-assembling</tspan>
        <tspan x="20" dy="20">
          nanoparticle network
        </tspan>
      </text>
      <text x="712" y={GEL + 94} text-anchor="end">
        gel reservoir
      </text>
      <text x="712" y={f1(signalAt.y - 58)} text-anchor="end">
        20-50nm Ag nanoparticles
      </text>
    </g>
  </svg>
);
