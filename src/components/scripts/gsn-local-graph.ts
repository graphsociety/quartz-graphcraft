/* eslint-disable no-restricted-syntax -- the mount returns its own teardown, which the caller runs */
// The local graph in a note's aside (graphsociety.inline.ts mounts it over the graph plugin's
// canvas). It shows what the plugin's local graph showed, the same nodes and the same edges:
// the note, every note and tag it touches, and every link among them. Here they sit on rings:
// the note at the centre, its neighbours at one hop, and (on request) theirs at two.
// - Each node is held to its place by a spring, and to its neighbours by its edges. On load
//   they spring out from the centre, ring by ring.
// - Drag a node and its neighbours follow; let go and all settle back. Drag the empty field
//   and the whole graph moves; let go and it glides, slows, and comes to rest in the middle.
// - Hover names a node and says how it is reached: its edges brighten and run in the
//   direction the links point.
// - A click (a press that does not drag) opens the note. A hop control shows one ring or both.

type Entry = { slug: string; title: string; links: string[]; tags?: string[] };
declare const fetchData: Promise<Record<string, Entry>>;

type Rel = "out" | "in" | "both";
interface GNode {
  id: string;
  title: string;
  tag: boolean;
  hop: 0 | 1 | 2;
  rel: Rel; // to the centre, for the first ring
  via: GNode | null; // the first-ring node a second-ring node is reached through
  angle: number;
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  live: boolean;
  el: SVGGElement;
}
interface Edge {
  a: GNode; // the link's source
  b: GNode; // its target
  rest: number;
  el: SVGLineElement;
}

const W = 320,
  H = 236,
  CX = W / 2,
  CY = H / 2 - 2;
const R1 = 60,
  R2 = 102,
  MAX2 = 60;
// The springs, per second: home (K, C), along edges (KE), and the whole graph's way back to
// the middle (KP, CP). Damped a little under critical, so a release overshoots once.
const K = 70,
  C = 11,
  KE = 34,
  KP = 26,
  CP = 8.5;
const CLICK = 4; // px a press may move and still count as a click
const SVGNS = "http://www.w3.org/2000/svg";
const KEY = "gsn-local-graph-hops";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The plugin's slug simplification: a folder's index is the folder.
const simplify = (s: string) => {
  const t = s.replace(/\/index$/, "");
  return t === "index" ? "" : t;
};

/** Two letters for the centre: the title's first two words, or its first two letters. */
const monogram = (title: string) => {
  const words = title
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .split(/\s+/)
    .filter(Boolean);
  const m = words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "?").slice(0, 2);
  return m.toUpperCase();
};

type Plan = {
  id: string;
  title: string;
  tag: boolean;
  hop: 0 | 1 | 2;
  rel: Rel;
  via: string;
  angle: number;
};

/** The plugin's graph (links between notes that exist, and a note's tags), around `focus`. */
function plan(raw: Record<string, Entry>, focusSlug: string) {
  const pages = new Map<string, Entry>();
  for (const k in raw) pages.set(simplify(k), raw[k]);
  const focus = simplify(focusSlug);
  const pairs = new Map<string, [string, string]>();
  const link = (a: string, b: string) => {
    if (a !== b) pairs.set(`${a}\u0000${b}`, [a, b]);
  };
  pages.forEach((e, id) => {
    for (const l of e.links ?? []) {
      const t = simplify(l);
      if (pages.has(t)) link(id, t);
    }
    for (const tag of e.tags ?? []) link(id, simplify(`tags/${tag}`));
  });
  const adj = new Map<string, Set<string>>();
  const out = new Map<string, Set<string>>();
  for (const [a, b] of pairs.values()) {
    (adj.get(a) ?? adj.set(a, new Set()).get(a)!).add(b);
    (adj.get(b) ?? adj.set(b, new Set()).get(b)!).add(a);
    (out.get(a) ?? out.set(a, new Set()).get(a)!).add(b);
  }
  const title = (id: string) =>
    id.startsWith("tags/")
      ? `#${id.slice(5)}`
      : pages.get(id)?.title || id.split("/").pop()!.replace(/-/g, " ");
  const near = (id: string) => [...(adj.get(id) ?? [])];

  // The first ring: notes by title, then tags, round from the top.
  const ring1 = near(focus).sort((a, b) => {
    const ta = a.startsWith("tags/"),
      tb = b.startsWith("tags/");
    return ta !== tb ? (ta ? 1 : -1) : title(a).localeCompare(title(b));
  });
  const nodes: Plan[] = [
    { id: focus, title: title(focus), tag: false, hop: 0, rel: "both", via: "", angle: 0 },
  ];
  ring1.forEach((id, k) => {
    const o = out.get(focus)?.has(id),
      i = out.get(id)?.has(focus);
    nodes.push({
      id,
      title: title(id),
      tag: id.startsWith("tags/"),
      hop: 1,
      rel: o && i ? "both" : o ? "out" : "in",
      via: focus,
      angle: -Math.PI / 2 + (k / ring1.length) * Math.PI * 2,
    });
  });

  // The second ring: each beyond the first-ring nodes it touches (their mean bearing),
  // then spread so none sit on top of each other.
  const angleOf = new Map(nodes.map((n) => [n.id, n.angle]));
  const seen = new Set(nodes.map((n) => n.id));
  const ring2: Plan[] = [];
  for (const r of ring1) {
    for (const id of near(r).sort()) {
      if (seen.has(id)) continue;
      seen.add(id);
      const by = near(id).filter((x) => ring1.includes(x));
      const sx = by.reduce((s, x) => s + Math.cos(angleOf.get(x)!), 0);
      const sy = by.reduce((s, x) => s + Math.sin(angleOf.get(x)!), 0);
      ring2.push({
        id,
        title: title(id),
        tag: id.startsWith("tags/"),
        hop: 2,
        rel: "both",
        via: r,
        angle: Math.atan2(sy, sx),
      });
    }
  }
  const shown2 = ring2.slice(0, MAX2).sort((a, b) => a.angle - b.angle);
  const gap = Math.min(0.22, (Math.PI * 2) / Math.max(shown2.length, 1));
  for (let pass = 0; pass < 24; pass++) {
    for (let i = 0; i < shown2.length; i++) {
      const a = shown2[i],
        b = shown2[(i + 1) % shown2.length];
      let d = b.angle - a.angle;
      if (i === shown2.length - 1) d += Math.PI * 2;
      if (shown2.length > 1 && d < gap) {
        a.angle -= (gap - d) / 2;
        b.angle += (gap - d) / 2;
      }
    }
  }
  nodes.push(...shown2);

  const ids = new Set(nodes.map((n) => n.id));
  const edges = [...pairs.values()].filter(([a, b]) => ids.has(a) && ids.has(b));
  return { nodes, edges };
}

const svgEl = <T extends SVGElement>(
  tag: string,
  attrs: Record<string, string | number>,
  parent: Element,
) => {
  const el = document.createElementNS(SVGNS, tag) as T;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  parent.append(el);
  return el;
};

export function mountLocalGraph(
  host: HTMLElement,
  focus: string,
  open: (slug: string) => void,
): () => void {
  let alive = true;
  let frame = 0;
  const off: (() => void)[] = [];
  const root = document.createElement("div");
  root.className = "gsn-lg";
  host.append(root);
  // One hop by default: what the plugin's local graph showed.
  let hops = localStorage.getItem(KEY) === "2" ? 2 : 1;

  void fetchData.then((index) => {
    if (!alive) return;
    const p = plan(index, focus);
    const hasRing2 = p.nodes.some((n) => n.hop === 2);
    const empty = p.nodes.length < 2;
    if (!hasRing2) hops = 1;

    root.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" aria-hidden="${empty}"><g class="world"></g></svg>
      ${empty ? `<p class="gsn-lg-empty">No links in or out yet.</p>` : ""}
      <div class="gsn-lg-tip" role="status" aria-live="polite" hidden><b></b><span></span></div>
      <div class="gsn-lg-foot">
        <span class="gsn-lg-key"><i class="k-out"></i>Links to</span>
        <span class="gsn-lg-key"><i class="k-in"></i>Linked from</span>
        <span class="gsn-lg-key"><i class="k-tag"></i>Tag</span>
        <span class="gsn-lg-hops" role="group" aria-label="Hops shown">
          <button type="button" data-hops="1" aria-pressed="${hops === 1}">1 hop</button>
          <button type="button" data-hops="2" aria-pressed="${hops === 2}"${hasRing2 ? "" : " disabled"}>2 hops</button>
        </span>
      </div>`;
    root.dataset.hops = String(hops);
    const svg = root.querySelector("svg")!;
    const world = svg.querySelector<SVGGElement>(".world")!;
    const tip = root.querySelector<HTMLElement>(".gsn-lg-tip")!;

    // ---- the drawing: rings, then edges under nodes, the centre on top ----
    svgEl("circle", { class: "ring r1", cx: CX, cy: CY, r: R1 }, world);
    svgEl("circle", { class: "ring r2", cx: CX, cy: CY, r: R2 }, world);
    svgEl("text", { class: "ring-label r1", x: CX - R1 + 6, y: CY + 3 }, world).textContent =
      "1 hop";
    svgEl("text", { class: "ring-label r2", x: CX - R2 + 6, y: CY + 3 }, world).textContent =
      "2 hops";
    const edgesG = svgEl<SVGGElement>("g", {}, world);
    const nodesG = svgEl<SVGGElement>("g", {}, world);

    const t0 = performance.now();
    const still = reduced();
    const byId = new Map<string, GNode>();
    let k1 = 0,
      k2 = 0;
    for (const n of p.nodes) {
      const r = n.hop === 1 ? R1 : n.hop === 2 ? R2 : 0;
      const hx = CX + r * Math.cos(n.angle),
        hy = CY + r * Math.sin(n.angle);
      const el = svgEl<SVGGElement>(
        "g",
        { class: `node h${n.hop} ${n.hop ? n.rel : "centre"}${n.tag ? " tag" : ""}` },
        n.hop ? nodesG : world,
      );
      const pip = svgEl<SVGGElement>("g", { class: "pip" }, el);
      if (n.hop) {
        el.setAttribute("tabindex", "0");
        el.setAttribute("role", "link");
        el.setAttribute("aria-label", n.title);
        const s = n.hop === 1 ? 1 : 0.62;
        svgEl("circle", { class: "hit", r: 10 }, pip);
        if (n.hop === 1 && n.rel !== "out" && !n.tag)
          svgEl("circle", { class: "halo", r: 8.5 }, pip);
        if (n.tag)
          svgEl(
            "rect",
            {
              class: "dot",
              x: -3.4 * s,
              y: -3.4 * s,
              width: 6.8 * s,
              height: 6.8 * s,
              transform: "rotate(45)",
            },
            pip,
          );
        else svgEl("circle", { class: "dot", r: 4.5 * s }, pip);
      } else {
        svgEl("circle", { class: "hit", r: 20 }, pip);
        svgEl("circle", { class: "aura", r: 19 }, pip);
        svgEl("circle", { class: "core", r: 14.5 }, pip);
        svgEl("text", { y: 3.6 }, pip).textContent = monogram(n.title);
      }
      const via = n.via ? (byId.get(n.via) ?? null) : null;
      const born = n.hop === 0 ? t0 : n.hop === 1 ? t0 + 140 + k1++ * 40 : t0 + 560 + k2++ * 22;
      const node: GNode = {
        id: n.id,
        title: n.title,
        tag: n.tag,
        hop: n.hop,
        rel: n.rel,
        via,
        angle: n.angle,
        hx,
        hy,
        x: still ? hx : (via?.hx ?? CX),
        y: still ? hy : (via?.hy ?? CY),
        vx: 0,
        vy: 0,
        born: still ? 0 : born,
        live: still,
        el,
      };
      byId.set(n.id, node);
    }
    const nodes = [...byId.values()];
    const centre = nodes[0];
    const edges: Edge[] = p.edges.map(([s, t]) => {
      const a = byId.get(s)!,
        b = byId.get(t)!;
      const hop = Math.max(a.hop, b.hop);
      const kind = a === centre || b === centre ? "spoke" : "chord";
      const el = svgEl<SVGLineElement>(
        "line",
        { class: `edge ${kind} h${hop}${b === centre ? " in" : ""}${b.tag ? " to-tag" : ""}` },
        edgesG,
      );
      return { a, b, rest: Math.hypot(b.hx - a.hx, b.hy - a.hy), el };
    });

    // ---- the clock ----
    let ox = 0,
      oy = 0,
      vox = 0,
      voy = 0; // the whole graph's offset from the middle
    let drag: {
      node: GNode | null;
      px: number;
      py: number;
      sx: number;
      sy: number;
      moved: boolean;
      id: number;
      t: number;
      vx: number;
      vy: number;
    } | null = null;
    let hover: GNode | null = null;
    let last = 0;

    const draw = () => {
      world.setAttribute("transform", `translate(${ox.toFixed(2)} ${oy.toFixed(2)})`);
      for (const n of nodes) {
        n.el.setAttribute("transform", `translate(${n.x.toFixed(2)} ${n.y.toFixed(2)})`);
        n.el.classList.toggle("born", n.live);
      }
      for (const e of edges) {
        e.el.setAttribute("x1", e.a.x.toFixed(2));
        e.el.setAttribute("y1", e.a.y.toFixed(2));
        e.el.setAttribute("x2", e.b.x.toFixed(2));
        e.el.setAttribute("y2", e.b.y.toFixed(2));
        e.el.classList.toggle("born", e.a.live && e.b.live);
      }
      if (hover) place(hover);
    };

    const tick = (t: number) => {
      frame = 0;
      const dt = Math.min((t - (last || t)) / 1000, 1 / 30);
      last = t;
      let busy = !!drag;
      for (const n of nodes) {
        if (n.live) continue;
        busy = true;
        if (t < n.born) {
          n.x = n.via?.x ?? CX;
          n.y = n.via?.y ?? CY;
        } else n.live = true;
      }
      const f = new Map<GNode, [number, number]>();
      const push = (n: GNode, x: number, y: number) => {
        const v = f.get(n) ?? [0, 0];
        v[0] += x;
        v[1] += y;
        f.set(n, v);
      };
      for (const e of edges) {
        if (!e.a.live || !e.b.live) continue;
        const dx = e.b.x - e.a.x,
          dy = e.b.y - e.a.y,
          d = Math.hypot(dx, dy) || 1e-3;
        const s = (KE * (d - e.rest)) / d;
        push(e.a, s * dx, s * dy);
        push(e.b, -s * dx, -s * dy);
      }
      for (const n of nodes) {
        if (!n.live || n === drag?.node) continue;
        const [ex, ey] = f.get(n) ?? [0, 0];
        n.vx += (K * (n.hx - n.x) - C * n.vx + ex) * dt;
        n.vy += (K * (n.hy - n.y) - C * n.vy + ey) * dt;
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (
          Math.abs(n.vx) + Math.abs(n.vy) > 0.4 ||
          Math.abs(n.hx - n.x) + Math.abs(n.hy - n.y) > 0.15
        )
          busy = true;
      }
      if (!(drag && !drag.node)) {
        vox += (-KP * ox - CP * vox) * dt;
        voy += (-KP * oy - CP * voy) * dt;
        ox += vox * dt;
        oy += voy * dt;
        if (Math.abs(vox) + Math.abs(voy) > 0.4 || Math.abs(ox) + Math.abs(oy) > 0.15) busy = true;
      }
      if (!busy) {
        // At rest: exactly home, and the clock stops until something moves.
        for (const n of nodes) {
          n.x = n.hx;
          n.y = n.hy;
          n.vx = n.vy = 0;
        }
        ox = oy = vox = voy = 0;
        last = 0;
      }
      draw();
      if (busy) wake();
    };
    const wake = () => {
      if (!frame && alive) frame = requestAnimationFrame(tick);
    };

    // ---- hover and the label ----
    const say = (n: GNode) => {
      if (!n.hop) return "This note";
      if (n.hop === 2)
        return n.tag ? `Tag on ${n.via!.title}` : `Two hops away, by way of ${n.via!.title}`;
      if (n.tag) return "Tag on this note";
      return n.rel === "both"
        ? "Links here, and is linked from here"
        : n.rel === "out"
          ? "Linked from this note"
          : "Links to this note";
    };
    // The label goes on whichever side of the node (above, below, right, left) keeps it inside
    // the panel and off the other nodes, preferring the side facing away from the centre; it
    // keeps its side while it still fits, so it does not flip as the graph moves.
    let side = "";
    const place = (n: GNode) => {
      const box = root.getBoundingClientRect();
      const m = n.el.getScreenCTM();
      if (!m) return;
      const x = m.e - box.left,
        y = m.f - box.top;
      const scale = Math.hypot(m.a, m.b);
      const w = tip.offsetWidth,
        h = tip.offsetHeight;
      const gap = (n.hop ? (n.hop === 1 ? 7 : 5) : 20) * scale + 9;
      const pad = 6;
      const others = nodes
        .filter((o) => o !== n && o.live && !(hops === 1 && o.hop === 2))
        .map((o) => {
          const om = o.el.getScreenCTM()!;
          return { x: om.e - box.left, y: om.f - box.top, r: (o.hop ? 7 : 20) * scale };
        });
      const at = {
        top: { l: x - w / 2, t: y - gap - h },
        bottom: { l: x - w / 2, t: y + gap },
        right: { l: x + gap, t: y - h / 2 },
        left: { l: x - gap - w, t: y - h / 2 },
      };
      const dx = n.x - CX,
        dy = n.y - CY;
      let best = "",
        bestScore = Infinity,
        bestPos = at.top;
      for (const [name, p0] of Object.entries(at)) {
        // Slide along the side to fit the panel's width (top/bottom) or height (left/right).
        const p = { ...p0 };
        if (name === "top" || name === "bottom")
          p.l = Math.max(pad, Math.min(box.width - w - pad, p.l));
        else p.t = Math.max(pad, Math.min(box.height - h - pad, p.t));
        const spill =
          Math.max(0, pad - p.l) +
          Math.max(0, p.l + w - (box.width - pad)) +
          Math.max(0, pad - p.t) +
          Math.max(0, p.t + h - (box.height - pad));
        let cover = 0;
        for (const o of others) {
          const cx = Math.max(p.l, Math.min(o.x, p.l + w)),
            cy = Math.max(p.t, Math.min(o.y, p.t + h));
          const d = Math.hypot(o.x - cx, o.y - cy);
          if (d < o.r + 3) cover += o.r + 3 - d + 6;
        }
        // Facing away from the centre is best; facing into it, worst.
        const dir = name === "top" ? -dy : name === "bottom" ? dy : name === "right" ? dx : -dx;
        const away = n.hop ? -dir / (Math.hypot(dx, dy) || 1) : name === "top" ? -1 : 0;
        const score = spill * 40 + cover * 4 + away * 6 + (name === side ? -4 : 0);
        if (score < bestScore) {
          bestScore = score;
          best = name;
          bestPos = p;
        }
      }
      side = best;
      tip.dataset.side = best;
      tip.style.left = `${bestPos.l}px`;
      tip.style.top = `${bestPos.t}px`;
      // The caret points at the node, wherever along the side the label slid to.
      tip.style.setProperty("--caret-x", `${Math.max(10, Math.min(w - 10, x - bestPos.l))}px`);
      tip.style.setProperty("--caret-y", `${Math.max(8, Math.min(h - 8, y - bestPos.t))}px`);
    };
    const show = (n: GNode | null) => {
      if (n === hover) return;
      hover = n;
      root.querySelectorAll(".lit, .hover").forEach((el) => el.classList.remove("lit", "hover"));
      root.classList.toggle("hovering", !!n);
      if (!n) {
        tip.hidden = true;
        side = "";
        return;
      }
      // The node, its edges (those shown), and the nodes at their other ends.
      n.el.classList.add("lit", "hover");
      for (const e of edges) {
        if (e.a !== n && e.b !== n) continue;
        if (hops === 1 && (e.a.hop === 2 || e.b.hop === 2)) continue;
        e.el.classList.add("lit");
        (e.a === n ? e.b : e.a).el.classList.add("lit");
      }
      tip.querySelector("b")!.textContent = n.title;
      tip.querySelector("span")!.textContent = say(n);
      tip.hidden = false;
      place(n);
    };
    const nodeAt = (target: EventTarget | null) => {
      const el = (target as Element | null)?.closest?.<SVGGElement>(".node");
      const n = el ? (nodes.find((x) => x.el === el) ?? null) : null;
      return n && hops === 1 && n.hop === 2 ? null : n;
    };

    // ---- the pointer: drag a node, or the field ----
    const toView = (e: PointerEvent) => {
      const m = svg.getScreenCTM();
      if (!m) return { x: 0, y: 0 };
      const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      return { x: q.x, y: q.y };
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const node = nodeAt(e.target);
      const q = toView(e);
      drag = {
        node,
        px: q.x,
        py: q.y,
        sx: e.clientX,
        sy: e.clientY,
        moved: false,
        id: e.pointerId,
        t: e.timeStamp,
        vx: 0,
        vy: 0,
      };
      svg.setPointerCapture(e.pointerId);
      root.classList.add("dragging");
      if (node) node.vx = node.vy = 0;
      else {
        vox = voy = 0;
        show(null);
      }
      wake();
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) {
        show(nodeAt(e.target));
        return;
      }
      const q = toView(e);
      const dx = q.x - drag.px,
        dy = q.y - drag.py;
      if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > CLICK)
        drag.moved = true;
      const dt = Math.max((e.timeStamp - drag.t) / 1000, 1 / 240);
      // A running estimate of the pointer's velocity, for the fling on release.
      drag.vx = drag.vx * 0.5 + (dx / dt) * 0.5;
      drag.vy = drag.vy * 0.5 + (dy / dt) * 0.5;
      drag.px = q.x;
      drag.py = q.y;
      drag.t = e.timeStamp;
      if (drag.node) {
        drag.node.x += dx;
        drag.node.y += dy;
      } else {
        ox += dx;
        oy += dy;
      }
      wake();
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      root.classList.remove("dragging");
      if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId);
      // A pointer that stopped before letting go throws nothing.
      const fresh = e.timeStamp - d.t < 80;
      const vx = fresh ? d.vx : 0,
        vy = fresh ? d.vy : 0;
      if (still) {
        if (d.node) {
          d.node.x = d.node.hx;
          d.node.y = d.node.hy;
        }
        ox = oy = 0;
        draw();
      } else if (d.node) {
        d.node.vx = vx;
        d.node.vy = vy;
      } else {
        vox = vx;
        voy = vy;
      }
      if (!d.moved && d.node?.hop && e.type === "pointerup") {
        show(null);
        open(d.node.id || "index");
        return;
      }
      // Still over a node? It keeps its label; over nothing, the label goes.
      const over = document.elementFromPoint(e.clientX, e.clientY);
      show(over && svg.contains(over) ? nodeAt(over) : null);
      wake();
    };
    svg.addEventListener("pointerdown", down);
    svg.addEventListener("pointermove", move);
    svg.addEventListener("pointerup", up);
    svg.addEventListener("pointercancel", up);
    // Leaving the figure, or a press anywhere else, takes the label away.
    svg.addEventListener("pointerleave", () => {
      if (!drag) show(null);
    });
    const outside = (e: PointerEvent) => {
      if (!svg.contains(e.target as Node)) show(null);
    };
    document.addEventListener("pointerdown", outside, true);
    off.push(() => document.removeEventListener("pointerdown", outside, true));

    // Keyboard: the label follows focus only when focus came from the keyboard.
    root.addEventListener("focusin", (e) => {
      const n = nodeAt(e.target);
      if (n && (e.target as Element).matches(":focus-visible")) show(n);
    });
    root.addEventListener("focusout", () => show(null));
    root.addEventListener("keydown", (e) => {
      const n = nodeAt(e.target);
      if (n?.hop && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        open(n.id || "index");
      } else if (e.key === "Escape") show(null);
    });

    root.addEventListener("click", (e) => {
      const btn = (e.target as Element).closest<HTMLButtonElement>("[data-hops]");
      if (!btn || btn.disabled) return;
      hops = Number(btn.dataset.hops);
      localStorage.setItem(KEY, String(hops));
      root.dataset.hops = String(hops);
      root
        .querySelectorAll("[data-hops]")
        .forEach((x) => x.setAttribute("aria-pressed", String(x === btn)));
      show(null);
    });

    draw();
    wake();
  });

  return () => {
    alive = false;
    cancelAnimationFrame(frame);
    for (const f of off) f();
    root.remove();
  };
}
