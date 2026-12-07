/**
 * Feed: six input lines converge on a reservoir board. They arrive as dashed
 * leads from beyond its far edge, gather into a connector, and fan out as
 * traces across an etched well to the first column of a 6 × 6 electrode
 * array. A signal runs down one feed, vanishes under the connector, comes out
 * on its trace, and enters the array, where it hops from electrode to
 * electrode, each one it leaves dimming behind it. Alone, the board feeds
 * itself on a random line; the pointer picks the line nearest it, whose trace
 * takes the bright edge and fires again and again. The slider is the hops per
 * signal.
 *
 * Paint and decay, fed down a line: a tween per signal, a decay per
 * electrode, and a hit test on the feeds' rest paths, which never move.
 */
const {
  Cam, clamp, facing, fit, lerp, open, prism, proj, rings, seg, unproj,
  tset, tval, tween, reducedMotion, disposer, flatDot, mk, place, pointer, put, register, solid,
} = HL;

const N = 6, PITCH = 8, GX = 54, GY = 35, WX = 74, WY = 55, WR = 33, BX1 = 114, BY1 = 108, PB = 5;
const FAR = -36, KX0 = 6, KX1 = 16, PIN = 4.4, STEP = 150, TAU = 450, GAP = 420, TRAIL = 12;
// Rest: a signal three hops into the array, its trail dimming behind it.
const REST = [[0, 2, 0.2], [1, 2, 0.4], [1, 3, 0.65], [2, 3, 1]];

const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

/** Feed i's world y at x: a wide fan beyond the board, the connector's pin, then its row of the array. */
function yAt(i, x) {
  const far = WY + (i - (N - 1) / 2) * 20, pin = WY + (i - (N - 1) / 2) * PIN, row = GY + i * PITCH;
  if (x < KX0) return lerp(far, pin, smooth((x - FAR) / (KX0 - 10 - FAR)));
  return lerp(pin, row, smooth((x - KX1 - 4) / (GX - 10 - KX1 - 4)));
}

/** Feed i in world points, x from a to b, with its running length. */
function path(i, a, b) {
  const pts = [];
  for (let x = a; x <= b + 1e-6; x += 2) pts.push([x, yAt(i, x)]);
  const len = [0];
  for (let k = 1; k < pts.length; k++) len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  return { pts, len, L: len[len.length - 1] };
}

/** The world point at length s along a path. */
function at(w, s) {
  s = clamp(s, 0, w.L);
  let k = 1;
  while (k < w.len.length - 1 && w.len[k] < s) k++;
  const t = (s - w.len[k - 1]) / (w.len[k] - w.len[k - 1] || 1), p = w.pts[k - 1], q = w.pts[k];
  return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let hops = Math.round(value), over = -1;

  const C = Cam(45, 0.5, 1.66);
  fit(C, [[FAR, WY - 50, 0], [FAR, WY + 50, 0], [0, 0, -PB], [BX1, BY1, -PB], [BX1, 0, -PB], [0, BY1, -PB]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const G = (p) => P(p[0], p[1], 0);

  // the board, and the well etched into it: two rings flush with its top
  const [br, bi] = rings(0, 0, BX1, BY1, 8, 2.2);
  put(solid(g), prism(P, front, br, bi, -PB, 0));
  for (const [r, cls] of [[WR, "nf"], [WR - 4, "nf lo"]]) {
    const ring = [];
    for (let k = 0; k <= 56; k++) ring.push(P(WX + r * Math.cos((k / 56) * Math.PI * 2), WY + r * Math.sin((k / 56) * Math.PI * 2), 0));
    mk("path", { d: open(ring), class: cls }, g);
  }
  // two mounting holes, in the corners the array leaves free
  for (const [x, y] of [[8, 8], [BX1 - 8, BY1 - 8]]) place(flatDot(g, C, 2.2, "dot off"), P(x, y, 0));

  // each feed: a dashed lead beyond the board, a trace across it, and the whole as one path for its signal
  const feeds = [];
  for (let i = 0; i < N; i++) {
    mk("path", { d: open(path(i, FAR, 0).pts.map(G)), class: "nf dash" }, g);
    const trace = mk("path", { d: open(path(i, 0, GX).pts.map(G)), class: "nf lo" }, g);
    feeds.push({ trace, w: path(i, FAR, GX) });
  }
  const trail = mk("path", { class: "nf hi" }, g), pulse = flatDot(g, C, 1.5, "dot");

  // the connector the feeds gather into, its six pins in a row on its lid
  const [kr, ki] = rings(KX0, WY - 15, KX1, WY + 15, 2.6, 1);
  const kel = solid(g);
  put(kel, prism(P, front, kr, ki, 0, 6));
  for (let i = 0; i < N; i++) place(flatDot(kel.g, C, 0.75, "dot m"), P((KX0 + KX1) / 2, WY + (i - (N - 1) / 2) * PIN, 6));
  const hidden = P((KX0 + KX1) / 2, WY, 0);

  // the array: one contact dot per electrode, and the hop just made as one bright segment under them
  const hop = mk("path", { class: "nf hi" }, g), els = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const dot = flatDot(g, C, 1.6, "dot off"), p = P(GX + j * PITCH, GY + i * PITCH, 0);
    place(dot, p);
    els.push({ i, j, p, dot, e: 0, cls: "dot off" });
  }
  const el = (i, j) => els[i * N + j];

  // the state of the one signal in flight: travelling a feed, walking the array, or a pause before the next
  let phase = "walk", feed = 2, sig = tween(0), head = null, prev = null, left = 0, last = 0, until = 0, drawn = NaN;

  function rest() {
    for (const e of els) e.e = 0;
    for (const [i, j, v] of REST) el(i, j).e = v;
    prev = el(1, 2); head = el(2, 3); phase = "walk"; left = 0; feed = 2;
  }
  rest();

  function launch(now) {
    feed = over >= 0 ? over : Math.floor(Math.random() * N);
    phase = "travel"; sig = tween(0); tset(sig, 1, now, 0);
  }
  function step() {
    const next = els.filter((e) => Math.abs(e.i - head.i) + Math.abs(e.j - head.j) === 1 && e !== prev);
    const forward = next.filter((e) => e.j > head.j);
    prev = head;
    const pool = forward.length && Math.random() < 0.55 ? forward : next;
    head = pool[Math.floor(Math.random() * pool.length)];
    head.e = 1;
  }
  function drawSignal(f) {
    if (f === drawn) return;
    drawn = f;
    if (f <= 0 || f >= 1) { trail.setAttribute("d", ""); place(pulse, hidden); return; }
    const w = feeds[feed].w, s = f * w.L;
    trail.setAttribute("d", open([at(w, s - TRAIL), at(w, s - TRAIL / 2), at(w, s)].map(G)));
    place(pulse, G(at(w, s)));
  }

  const B = register(stage, (dt, now) => {
    if (reducedMotion() && over < 0) { rest(); drawSignal(0); }
    else if (phase === "travel") {
      const f = tval(sig, now);
      drawSignal(f);
      if (f >= 1) { phase = "walk"; prev = null; head = el(feed, 0); head.e = 1; left = hops; last = now; }
    } else if (phase === "walk" && now - last >= STEP) {
      last = now;
      if (left-- > 0) step(); else { phase = "gap"; until = now + GAP; }
    } else if (phase === "gap" && now >= until) launch(now);
    for (const e of els) {
      if (!reducedMotion()) e.e *= Math.exp((-dt * 1000) / TAU);
      const cls = e === head && phase === "walk" ? "dot" : e.e > 0.22 ? "dot m" : "dot off";
      if (cls !== e.cls) { e.cls = cls; e.dot.setAttribute("class", cls); }
    }
    hop.setAttribute("d", prev && head && phase === "walk" ? seg(prev.p, head.p) : "");
    return !reducedMotion() || over >= 0;
  });
  bag.add(B.unregister);

  /** Picks feed a (-1 lets the board feed itself): its trace takes the bright edge. */
  function choose(a) {
    if (a === over) return;
    feeds.forEach((f, i) => f.trace.setAttribute("class", i === a ? "nf hi" : "nf lo"));
    over = a;
    read.textContent = a < 0 ? "rest" : "in " + (a + 1);
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (q) => {
      const [x, y] = unproj(C, q[0], q[1], 0), cx = clamp(x, FAR, GX);
      let best = -1, d = 9;
      for (let i = 0; i < N; i++) if (Math.abs(yAt(i, cx) - y) < d && x > FAR - 6 && x < BX1) { d = Math.abs(yAt(i, cx) - y); best = i; }
      choose(best);
    },
    leave: () => choose(-1),
  }));
  bag.add(() => svg.replaceChildren());
  read.textContent = "rest";

  return {
    set: (v) => { hops = Math.round(v); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "feed",
  means: "Six feed lines converge on an electrode array: signals run in, then hop from electrode to electrode, each dimming behind them.",
  rules: [1, 4, 5, 6],
  range: [2, 5, 9],
  mount,
});
