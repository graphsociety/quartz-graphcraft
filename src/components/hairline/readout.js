/**
 * Readout: the output layer of a physical reservoir computer. A round dish of
 * polymer gel, dusted with silver nanoparticles, sits on a board; six wires
 * run from under it to six small readout channels. While the pointer is on the
 * figure, signals leave the gel at random, staggered times, course down the
 * wires and vanish into their channel, which takes the bright edge as it
 * reads. Off the figure, the pulses in flight land and the loop sleeps. The
 * slider is the mean gap between pulses, in ms.
 *
 * Pulses are born under the dish and die under a channel: both are opaque and
 * painted after the wires, so a pulse appears and vanishes by occlusion alone.
 */
const {
  Cam, clamp, facing, fit, lerp, open, prism, proj, rings, rrect, seg,
  tset, tval, tween, disposer, flatDot, mk, place, pointer, put, register, solid,
} = HL;

const N = 6, GX = 30, GY = 40, GR = 30, GH = 8, BX = 120, BW = 11, BH = 8, PITCH = 15, Y0 = 5;
const WX0 = 36, WX1 = 72, WX2 = 102, WEND = BX + BW - 2, TRAIL = 12, PB = 5;

/** A small seeded random, so the nanoparticles sit in the same places every time. */
function rand(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** Wire i in world points: out of the gel, a smooth jog, then straight into channel i. */
function wire(i) {
  const ys = GY + (i - (N - 1) / 2) * 5.2, yb = Y0 + i * PITCH + BW / 2, pts = [];
  for (let x = WX0; x <= WEND; x += 2) {
    const t = clamp((x - WX1) / (WX2 - WX1), 0, 1), e = t * t * (3 - 2 * t);
    pts.push([x, lerp(ys, yb, e)]);
  }
  const len = [0];
  for (let k = 1; k < pts.length; k++) len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  return { pts, len, L: len[len.length - 1] };
}

/** The world point at arc length s along a wire. */
function at(w, s) {
  s = clamp(s, 0, w.L);
  let k = 1;
  while (k < w.len.length - 1 && w.len[k] < s) k++;
  const t = (s - w.len[k - 1]) / (w.len[k] - w.len[k - 1] || 1), a = w.pts[k - 1], b = w.pts[k];
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let gap = value, over = false, next = 0, lit = 2;

  const C = Cam(45, 0.5, 1.78);
  fit(C, [[-4, -2, -PB], [140, 90, -PB], [140, -2, -PB], [-4, 90, -PB], [GX - GR, GY - GR, GH], [BX, Y0, BH]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  // the board everything stands on
  const [br, bi] = rings(-4, -2, 140, 90, 8, 2.2);
  put(solid(g), prism(P, front, br, bi, -PB, 0));

  // wires and their pulses lie on the board, painted before the dish and the channels that hide their ends
  const wires = [], pulses = [];
  for (let i = 0; i < N; i++) {
    const w = wire(i);
    wires.push(w);
    mk("path", { d: open(w.pts.map((p) => P(p[0], p[1], 0))), class: "nf lo" }, g);
  }
  for (let i = 0; i < N; i++) {
    const trail = mk("path", { class: "nf hi" }, g), dot = flatDot(g, C, 1.5, "dot");
    pulses.push({ i, trail, dot, tw: tween(0), live: false, drawn: NaN });
  }

  // the dish of gel: a round wall, its lip as the crease, the meniscus a dim ring just inside
  const dish = rrect(GX - GR, GY - GR, GX + GR, GY + GR, GR, 14), lip = rrect(GX - GR + 2.4, GY - GR + 2.4, GX + GR - 2.4, GY + GR - 2.4, GR - 2.4, 14);
  put(solid(g), prism(P, front, dish, lip, 0, GH));
  const men = rrect(GX - GR + 5, GY - GR + 5, GX + GR - 5, GY + GR - 5, GR - 5, 14);
  mk("path", { d: open(men.map((q) => P(q.u, q.v, GH)).concat([P(men[0].u, men[0].v, GH)])), class: "nf lo" }, g);

  // silver nanoparticles suspended in the gel: a scatter of dim grains, a few larger ones
  const rnd = rand(7);
  for (let k = 0; k < 90; k++) {
    const x = GX + (rnd() * 2 - 1) * (GR - 7), y = GY + (rnd() * 2 - 1) * (GR - 7);
    if (Math.hypot(x - GX, y - GY) > GR - 7) continue;
    const big = rnd() < 0.12;
    place(flatDot(g, C, big ? 0.8 : 0.45, big ? "dot m" : "dot off"), P(x, y, GH));
  }

  // the readout channels, far to near, each numbered by one dot in a 2 × 3 grid on its lid
  const boxes = [];
  for (let i = 0; i < N; i++) {
    const y0 = Y0 + i * PITCH, [r, ri] = rings(BX, y0, BX + BW, y0 + BW, 2.4, 0.9), el = solid(g);
    put(el, prism(P, front, r, ri, 0, BH));
    for (let k = 0; k < 6; k++) {
      const cx = BX + BW / 2 + ((k % 2) - 0.5) * 3, cy = y0 + BW / 2 + (Math.floor(k / 2) - 1) * 2.8;
      place(flatDot(el.g, C, 0.5, k === i ? "dot m" : "dot off"), P(cx, cy, BH));
    }
    boxes.push(el);
  }
  boxes[lit].sil.classList.add("hi");

  /** Hands the bright edge to channel i. */
  function light(i) {
    if (i === lit) return;
    boxes[lit].sil.classList.remove("hi");
    boxes[i].sil.classList.add("hi");
    lit = i;
    read.textContent = "ch " + (i + 1);
  }

  function draw(p, f) {
    if (f === p.drawn) return;
    p.drawn = f;
    const w = wires[p.i], s = f * (w.L + TRAIL), a = at(w, s - TRAIL), b = at(w, s), m = at(w, s - TRAIL / 2);
    p.trail.setAttribute("d", seg(P(a[0], a[1], 0), P(m[0], m[1], 0)) + seg(P(m[0], m[1], 0), P(b[0], b[1], 0)));
    place(p.dot, P(b[0], b[1], 0));
  }

  /** Sends a pulse down a quiet wire, chosen at random. */
  function launch(now) {
    const idle = pulses.filter((p) => !p.live);
    if (!idle.length) return;
    const p = idle[Math.floor(Math.random() * idle.length)];
    p.live = true;
    p.tw = tween(0);
    tset(p.tw, 1, now, Math.random() * gap * 0.5);
  }

  const B = register(stage, (_dt, now) => {
    if (over && now >= next) { launch(now); next = now + gap * (0.5 + Math.random()); }
    let busy = false;
    for (const p of pulses) {
      const f = p.live ? tval(p.tw, now) : 0;
      draw(p, f);
      if (!p.live) continue;
      if (f >= 1) { p.live = false; light(p.i); draw(p, 0); }
      else busy = true;
    }
    return over || busy;
  });
  bag.add(B.unregister);

  bag.add(pointer(stage, {
    move: () => {
      if (over) return;
      over = true; next = performance.now();
      read.textContent = "ch " + (lit + 1);
      B.wake();
    },
    leave: () => { over = false; read.textContent = "rest"; B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());
  read.textContent = "rest";

  return {
    set: (v) => { gap = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "readout",
  means: "Silver nanoparticles in a gel: under the pointer, signals leave at random and vanish into six readout channels.",
  rules: [4, 5, 6, 7],
  range: [520, 300, 140],
  mount,
});
