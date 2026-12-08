// The add-reaction face: a solid disc with its features cut through it by a mask, so each feature
// is one stroke that can change shape. At rest it is the flat, empty face; clicked (gsn-comms.ts,
// toggleEmoji) it shapeshifts into a tongue-out wink (the right eye folds into a wink, the mouth
// widens and the tongue drops out of it) and 0.8s on shifts back.

type Feature = "wink" | "mouth" | "tongue";

// Each feature has the same commands in both faces, so their numbers interpolate point for point.
const FACES: Record<"empty" | "wink", Record<Feature, number[]>> = {
  empty: {
    wink: [14.99, 10, 15, 10, 15.01, 10], // M x y Q cx cy x y: a dot
    mouth: [9, 15, 12, 15, 15, 15],
    tongue: [10, 15, 10, 15, 14, 15, 14, 15], // M x y C ...: folded flat on the mouth
  },
  wink: {
    wink: [13.6, 10.9, 15, 8.9, 16.4, 10.9],
    mouth: [8.6, 14, 12, 14, 15.4, 14],
    tongue: [10, 14.5, 10, 18.8, 14, 18.8, 14, 14.5],
  },
};
const ORDER: Feature[] = ["wink", "mouth", "tongue"];

const r = (v: number) => Math.round(v * 1000) / 1000;
const d = (f: Feature, n: number[]) => {
  const v = n.map(r);
  return f === "tongue"
    ? `M${v[0]} ${v[1]}C${v[2]} ${v[3]} ${v[4]} ${v[5]} ${v[6]} ${v[7]}`
    : `M${v[0]} ${v[1]}Q${v[2]} ${v[3]} ${v[4]} ${v[5]}`;
};

let uid = 0;

/**
 * The face's markup, as one of the chat's icons (class gsn-cm-i). `key` names its place (a
 * message and where on it), so the same face is the same markup on every redraw: the feed
 * keeps rows whose markup did not change (gsn-comms.ts, keepFeedNodes), and a fresh mask id
 * each time rebuilt every row, terminals and all. Without one, a fresh id is drawn.
 */
export function faceIcon(winking = false, key?: string) {
  const id = key ? `gsn-face-${key.replace(/[^\w-]/g, "_")}` : `gsn-face-${++uid}`;
  const face = FACES[winking ? "wink" : "empty"];
  // Inline styles: the stylesheets draw icons as unfilled strokes, which would hollow the disc.
  const cut =
    'style="fill:none;stroke:#000;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"';
  return `<svg class="gsn-cm-i gsn-cm-face" viewBox="0 0 24 24" aria-hidden="true"${winking ? " data-wink" : ""}><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" style="fill:#fff;stroke:none"/><path ${cut} d="M8.99 10h.02"/>${ORDER.map((f) => `<path data-f="${f}" ${cut} d="${d(f, face[f])}"/>`).join("")}</mask><circle cx="12" cy="12" r="10" mask="url(#${id})" style="fill:currentColor;stroke:none"/></svg>`;
}

// Quick off the mark, a small overshoot, settled: the same slip the homepage glyph has.
const slick = (t: number) => {
  const c = 1.2;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
};

const live = new WeakMap<SVGSVGElement, { frame: number; cur: Record<Feature, number[]> }>();

/** Shapeshift a face (from faceIcon) into the wink or back, from wherever it is now. */
export function morphFace(svg: SVGSVGElement | null | undefined, winking: boolean) {
  if (!svg?.classList.contains("gsn-cm-face")) return;
  const to = FACES[winking ? "wink" : "empty"];
  const paths = Object.fromEntries(
    ORDER.map((f) => [f, svg.querySelector<SVGPathElement>(`[data-f="${f}"]`)]),
  ) as Record<Feature, SVGPathElement | null>;
  const state = live.get(svg) ?? {
    frame: 0,
    cur: structuredClone(FACES[svg.hasAttribute("data-wink") ? "wink" : "empty"]),
  };
  live.set(svg, state);
  cancelAnimationFrame(state.frame);
  svg.toggleAttribute("data-wink", winking);

  const draw = () => ORDER.forEach((f) => paths[f]?.setAttribute("d", d(f, state.cur[f])));
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    state.cur = structuredClone(to);
    return draw();
  }
  const from = structuredClone(state.cur);
  // The wink leads, the mouth follows, the tongue comes last (and goes first on the way back).
  const lag: Record<Feature, number> = winking
    ? { wink: 0, mouth: 50, tongue: 110 }
    : { tongue: 0, mouth: 40, wink: 70 };
  const DUR = 420;
  const t0 = performance.now();
  const tick = (now: number) => {
    let running = false;
    for (const f of ORDER) {
      const t = Math.min(Math.max((now - t0 - lag[f]) / DUR, 0), 1);
      if (t < 1) running = true;
      const e = slick(t);
      const a = from[f];
      const b = to[f];
      state.cur[f] = a.map((v, k) => v + (b[k]! - v) * e);
    }
    draw();
    if (running) state.frame = requestAnimationFrame(tick);
  };
  state.frame = requestAnimationFrame(tick);
  // The whole face gives as it changes: a squash and a tilt toward the wink, then settles.
  svg.animate(
    winking
      ? [
          { transform: "none" },
          { transform: "scale(1.12, 0.88) rotate(-6deg)", offset: 0.3 },
          { transform: "scale(0.96, 1.05) rotate(4deg)", offset: 0.65 },
          { transform: "rotate(-8deg)" },
        ]
      : [
          { transform: "rotate(-8deg)" },
          { transform: "scale(0.92, 1.06)", offset: 0.4 },
          { transform: "none" },
        ],
    { duration: DUR + 120, easing: "ease-out", fill: "forwards" },
  );
}
