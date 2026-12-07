/**
 * Electrodes: a sixteen-pad electrode array on a substrate slab. Each pad
 * keeps an excitation that decays; its height follows it on a spring. With
 * nobody near, the array fires on its own: a spike walks from pad to
 * neighbouring pad and leaves a sinking trail. The pointer stimulates the pad
 * under it and the current spreads to its neighbours, staggered by distance.
 * The firing pad takes the bright edge; each pad's contact dot dims as it
 * decays. The slider is the afterglow, in ms.
 *
 * The pattern: paint and decay. A decay per pad, a spring per height, a hit
 * test on the pads' rest tops, and an idle walk that never leaves rest flat.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, unproj, spring, stepS,
  flatDot, mk, place, pointer, put, register, reducedMotion, disposer, solid,
} = HL;

const N = 4, PITCH = 34, FOOT = 20, PH = 2.4, LIFT = 6, SB = 10, X0 = -9, X1 = N * PITCH + 9;
const STEP = 150, STAGGER = 45, REACH = 2.3;
// Rest: the moment after a walk, a spike on pad 2·1 and its trail sinking behind it.
const REST = [[0, 2, 0.18], [1, 2, 0.36], [1, 1, 0.62], [2, 1, 1]];

/** The share of the stimulus that reaches a pad d pitches away: 1 → .42 → .14 at 2, nothing past the reach. */
const spread = (d) => (d === 0 ? 1 : d > REACH ? 0 : 0.42 * Math.exp(-(d - 1) * 1.1));

/** A small seeded generator, so the idle walk is the same on every load. */
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let tau = value;
  const C = Cam(45, 0.5, 1.4);
  fit(C, [[X0, X0, -SB], [X1, X1, -SB], [X1, X0, -SB], [X0, X1, -SB], [X0, X0, PH + LIFT]], 200, 166);
  const P = proj(C), front = facing(C), rand = rng(7);

  const g = mk("g", {}, svg);
  const [sr, si] = rings(X0, X0, X1, X1, 7, 2.2);
  put(solid(g), prism(P, front, sr, si, -SB, 0));

  // Diagonal by diagonal from the back corner, so appending is painting back to front.
  const pads = [], at = (i, j) => pads.find((p) => p.i === i && p.j === j);
  for (let s = 0; s <= 2 * (N - 1); s++) for (let i = 0; i < N; i++) {
    const j = s - i;
    if (j < 0 || j >= N) continue;
    const x0 = i * PITCH + (PITCH - FOOT) / 2, y0 = j * PITCH + (PITCH - FOOT) / 2;
    const [ring, inner] = rings(x0, y0, x0 + FOOT, y0 + FOOT, 2.4, 1.6);
    const el = solid(g), dot = flatDot(el.g, C, 1.7, "dot off");
    pads.push({ i, j, ring, inner, e: 0, stim: null, sp: null, el, dot, cls: "dot off", drawn: NaN });
  }
  for (const [i, j, e] of REST) at(i, j).e = e;
  for (const p of pads) p.sp = spring(PH + LIFT * p.e, { eps: 0.04 });

  let head = at(2, 1), prev = at(1, 1), over = null, lastStep = 0, idleFrom = 0, lit = null;

  function draw(p) {
    const h = Math.max(PH, p.sp.x);
    if (h === p.drawn) return;
    p.drawn = h;
    put(p.el, prism(P, front, p.ring, p.inner, 0, h));
    place(p.dot, P((p.i + 0.5) * PITCH, (p.j + 0.5) * PITCH, h));
  }
  /** The contact dot: bright only on the pad that fires, medium while it still glows, dim once it has sunk. */
  function mark(p) {
    const cls = p === lit ? "dot" : p.e > 0.2 ? "dot m" : "dot off";
    if (cls !== p.cls) { p.cls = cls; p.dot.setAttribute("class", cls); }
  }
  function light(p) {
    if (p === lit) return;
    if (lit) lit.el.sil.classList.remove("hi");
    lit = p;
    if (lit) lit.el.sil.classList.add("hi");
  }

  /** The idle walk: the spike moves to a neighbour it did not just leave, now and then jumping to start a new walk. */
  function walk() {
    if (rand() < 0.1) { prev = null; head = pads[Math.floor(rand() * pads.length)]; }
    else {
      const next = pads.filter((p) => Math.abs(p.i - head.i) + Math.abs(p.j - head.j) === 1 && p !== prev);
      prev = head; head = next[Math.floor(rand() * next.length)];
    }
    head.e = 1;
  }

  const B = register(stage, (dt, now) => {
    const idle = !over, still = reducedMotion();
    if (idle && still) for (const p of pads) p.e = 0;
    if (idle && still) for (const [i, j, e] of REST) at(i, j).e = e;
    if (idle && !still && now >= idleFrom && now - lastStep >= STEP) { lastStep = now; walk(); }
    let m = idle && !still;
    for (const p of pads) {
      if (!(idle && still)) p.e *= Math.exp((-dt * 1000) / tau);
      if (p.stim && now >= p.stim.at) p.e = Math.max(p.e, p.stim.level);
      if (p.e < 0.004) p.e = 0;
      p.sp.t = PH + LIFT * p.e;
      if (stepS(p.sp, dt)) m = true;
      draw(p);
    }
    light(over || head);
    pads.forEach(mark);
    return m;
  });
  bag.add(B.unregister);

  /** Stimulates pad a: the current reaches each pad by its distance, after a delay that grows with it. */
  function choose(a) {
    if (a === over) return;
    const now = performance.now();
    over = a;
    for (const p of pads) {
      const d = a ? Math.hypot(p.i - a.i, p.j - a.j) : 0;
      p.stim = a && spread(d) > 0 ? { at: now + d * STAGGER, level: spread(d) } : null;
    }
    if (a) read.textContent = `pad ${a.i}·${a.j}`;
    else { read.textContent = "rest"; head = lit || head; prev = null; idleFrom = now + 700; }
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (q) => {
      const [x, y] = unproj(C, q[0], q[1], PH);
      const i = Math.floor(x / PITCH), j = Math.floor(y / PITCH);
      choose(i >= 0 && i < N && j >= 0 && j < N ? at(i, j) : null);
    },
    leave: () => choose(null),
  }));
  bag.add(() => svg.replaceChildren());
  read.textContent = "rest";

  return {
    set: (v) => { tau = clamp(v, 60, 2000); B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "electrodes",
  means: "A sixteen-pad electrode array: spikes walk from pad to pad and sink, and the pad under the pointer fires into its neighbours.",
  rules: [1, 2, 5, 7],
  range: [200, 450, 900],
  mount,
});
