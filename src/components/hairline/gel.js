/**
 * Gel: a glass tank of polymer gel with silver nanoparticles suspended through
 * its depth, five electrode pads on its floor. The pointer picks a pad; from
 * it a network grows particle to particle in curved filaments, hop by hop,
 * each particle lighting as a filament reaches it. The first route to touch
 * another pad conducts: it, and the two pads it joins, take the bright edge.
 * At rest, a network has already grown from one pad. The slider is the
 * reach, in hops.
 *
 * The tank is glass, so it is drawn last and unfilled: its outline, rim and
 * gel level lie over what is inside without hiding it.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, prism, proj, rings, ringAt, rrect,
  tdone, tset, tval, tween, disposer, mk, place, pointer, put, register, solid,
} = HL;

const W = 100, H = 58, R = 12, PB = 6, NP = 64, STEP = 60, PADS = [[16, 16], [84, 18], [50, 50], [18, 84], [82, 82]];
const REST_PAD = 3;

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pads, then particles, each a world point; edges join each particle to its three nearest, and each pad to the nearest low ones. */
function graph() {
  const rand = rng(11), nodes = PADS.map(([x, y]) => ({ w: [x, y, 2], pad: true }));
  while (nodes.length < PADS.length + NP) {
    const w = [9 + rand() * (W - 18), 9 + rand() * (W - 18), 7 + rand() * (H - 18)];
    if (nodes.some((n) => !n.pad && Math.hypot(n.w[0] - w[0], n.w[1] - w[1], n.w[2] - w[2]) < 8)) continue;
    nodes.push({ w, pad: false, big: rand() < 0.2 });
  }
  const d = (a, b) => Math.hypot(nodes[a].w[0] - nodes[b].w[0], nodes[a].w[1] - nodes[b].w[1], nodes[a].w[2] - nodes[b].w[2]);
  const adj = nodes.map(() => new Set()), parts = nodes.map((_, i) => i).filter((i) => !nodes[i].pad);
  nodes.forEach((n, i) => {
    const near = parts.filter((j) => j !== i).sort((a, b) => d(i, a) - d(i, b)).slice(0, n.pad ? 2 : 3);
    for (const j of near) { adj[i].add(j); adj[j].add(i); }
  });
  return { nodes, adj, d };
}

/** The network grown from pad s within `hops`: each node sends up to two filaments to its nearest unreached neighbours. */
function grow({ nodes, adj, d }, s, hops) {
  const parent = new Map([[s, -1]]), depth = new Map([[s, 0]]), q = [s];
  let target = -1;
  while (q.length) {
    const u = q.shift();
    if ((nodes[u].pad && u !== s) || depth.get(u) >= hops) continue;
    const next = [...adj[u]].filter((v) => !parent.has(v)).sort((a, b) => d(u, a) - d(u, b)).slice(0, 2);
    for (const v of next) {
      parent.set(v, u); depth.set(v, depth.get(u) + 1); q.push(v);
      if (nodes[v].pad && target < 0) target = v;
    }
  }
  const path = new Set();
  for (let v = target; v >= 0; v = parent.get(v)) path.add(v);
  return { s, parent, depth, target, path };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let hops = Math.round(value), over = -1;
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[-PB, -PB, -PB], [W + PB, W + PB, -PB], [W + PB, -PB, -PB], [-PB, W + PB, -PB], [0, 0, H]], 200, 166);
  const P = proj(C), front = facing(C), G = graph(), g = mk("g", {}, svg);
  const S = (n) => P(n.w[0], n.w[1], n.w[2]);

  // the plinth, and the pads on the tank's floor
  const [br, bi] = rings(-PB, -PB, W + PB, W + PB, R + 4, 2.2);
  put(solid(g), prism(P, front, br, bi, -PB, 0));
  const pads = PADS.map(([x, y]) => {
    const [r, ri] = rings(x - 6, y - 6, x + 6, y + 6, 2.4, 1), el = solid(g);
    put(el, prism(P, front, r, ri, 0, 2));
    return el;
  });

  // every filament the gel could grow, as a curve from one node to the other; drawn only as far as it has grown
  const edges = [], key = (a, b) => (a < b ? a + "-" + b : b + "-" + a), byKey = new Map();
  const eg = mk("g", {}, g);
  G.adj.forEach((set, a) => set.forEach((b) => {
    if (byKey.has(key(a, b))) return;
    const e = { a, b, from: a, to: b, el: mk("path", { class: "nf" }, eg), tw: tween(0), drawn: NaN, bend: (a * 7 + b * 13) % 2 ? 0.24 : -0.24 };
    byKey.set(key(a, b), e); edges.push(e);
  }));
  const dots = G.nodes.map((n) => (n.pad ? null : mk("circle", { r: n.big ? 1.5 : 1, class: "dot off" }, g)));
  G.nodes.forEach((n, i) => dots[i] && place(dots[i], S(n)));
  const cls = G.nodes.map(() => "dot off");

  // the glass, last and unfilled: outline, gel level and rim
  const tank = rrect(0, 0, W, W, R, 8);
  mk("path", { d: poly(hull(ringAt(P, tank, 0).concat(ringAt(P, tank, H)))), class: "nf sil" }, g);
  mk("path", { d: poly(ringAt(P, rrect(1.5, 1.5, W - 1.5, W - 1.5, R - 1.5, 8), H - 6)), class: "nf lo" }, g);
  mk("path", { d: poly(ringAt(P, tank, H)), class: "nf" }, g);

  function curve(e, f) {
    const A = S(G.nodes[e.from]), B = S(G.nodes[e.to]), dx = B[0] - A[0], dy = B[1] - A[1];
    const c = [(A[0] + B[0]) / 2 - dy * e.bend, (A[1] + B[1]) / 2 + dx * e.bend], pts = [];
    for (let k = 0; k <= 10; k++) {
      const t = (k / 10) * f, u = 1 - t;
      pts.push([u * u * A[0] + 2 * u * t * c[0] + t * t * B[0], u * u * A[1] + 2 * u * t * c[1] + t * t * B[1]]);
    }
    return open(pts);
  }

  let net = grow(G, REST_PAD, hops);
  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const e of edges) {
      const f = clamp(tval(e.tw, now), 0, 1);
      if (f !== e.drawn) { e.drawn = f; e.el.setAttribute("d", f > 0.001 ? curve(e, f) : ""); }
      if (!tdone(e.tw, now)) moving = true;
    }
    // a node lights once the filament into it has arrived
    G.nodes.forEach((n, i) => {
      const p = net.parent.get(i), e = p >= 0 && p !== undefined ? byKey.get(key(p, i)) : null;
      const reached = p === -1 || (e && e.drawn > 0.98);
      if (n.pad) { pads[i].sil.classList.toggle("hi", i === net.s || (!!reached && net.path.has(i))); return; }
      const c = reached ? (net.path.has(i) ? "dot" : "dot m") : "dot off";
      if (c !== cls[i]) { cls[i] = c; dots[i].setAttribute("class", c); }
    });
    return moving;
  });
  bag.add(B.unregister);

  /** Grows the network from pad s, staggered outwards by hop; filaments outside it withdraw. */
  function choose(s, force) {
    if (s === over && !force) return;
    over = s;
    const src = s < 0 ? REST_PAD : s, now = performance.now();
    net = grow(G, src, hops);
    for (const e of edges) {
      const pa = net.parent.get(e.b) === e.a ? e.a : net.parent.get(e.a) === e.b ? e.b : -1;
      if (pa < 0) { tset(e.tw, 0, now, 0); e.el.setAttribute("class", "nf"); continue; }
      if (e.drawn <= 0.001 || !(e.drawn >= 0)) { e.from = pa; e.to = pa === e.a ? e.b : e.a; }
      tset(e.tw, 1, now, net.depth.get(pa) * STEP);
      e.el.setAttribute("class", net.path.has(e.a) && net.path.has(e.b) ? "nf hi" : "nf");
    }
    read.textContent = s < 0 ? "rest" : net.target >= 0 ? `pad ${s + 1}–${net.target + 1}` : `pad ${s + 1}`;
    B.wake();
  }

  bag.add(pointer(stage, {
    move: ([x, y]) => {
      let best = -1, bd = 26;
      PADS.forEach(([px, py], i) => { const q = P(px, py, 0), dd = Math.hypot(q[0] - x, q[1] - y); if (dd < bd) { bd = dd; best = i; } });
      choose(best);
    },
    leave: () => choose(-1),
  }));
  bag.add(() => svg.replaceChildren());
  choose(-1, true);

  return {
    set: (v) => { hops = Math.round(v); choose(over, true); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "gel",
  means: "Silver nanoparticles suspended in a gel: from the pad under the pointer, a network of filaments grows until it reaches another pad.",
  rules: [1, 2, 4, 6],
  range: [3, 5, 8],
  mount,
});
