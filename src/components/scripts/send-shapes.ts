// The "Write to Graph Society" glyph's three disguises: arrow (at rest), paper plane (hover),
// hot-air balloon (sent). Each is drawn as the same three strokes, every stroke the same number of
// cubic segments, so any one can be interpolated point for point into any other
// (send.inline.ts). Strokes: 0, the body (chevron / plane outline / envelope and basket, all
// traced clockwise from the leading point); 1, the spine (shaft / fold / the two ribs); 2, the
// band (riding the spine until the balloon pulls it out across the envelope).

type Pt = readonly [number, number];
/** A stroke: start x, y, then c1x, c1y, c2x, c2y, x, y for each cubic segment. */
export type Stroke = number[];
export type Shape = readonly [Stroke, Stroke, Stroke];

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** A straight run from a to b as cubic segments, cut at the given fractions. */
const run = (a: Pt, b: Pt, cuts: number[] = []): number[] => {
  const stops = [0, ...cuts, 1];
  const out: number[] = [];
  for (let i = 1; i < stops.length; i++) {
    const p = lerp(a, b, stops[i - 1]!);
    const q = lerp(a, b, stops[i]!);
    out.push(...lerp(p, q, 1 / 3), ...lerp(p, q, 2 / 3), ...q);
  }
  return out;
};

const stroke = (start: Pt, ...segs: number[][]): Stroke => [...start, ...segs.flat()];

// Cuts shared by arrow and plane, so their joints land where the balloon's do.
const LEAD = [0.47, 0.83, 0.94]; // leading edge: envelope's upper right, lower right, basket side, basket corner
const UNDER = [0.7]; // basket floor, basket corner
const TRAIL = [0.25]; // basket's left wall, envelope's lower left
const SPINE = [0.43, 0.57]; // left rib, the crown, right rib

const C: Pt = [20, 12]; // arrow tip
const LO: Pt = [14, 18];
const UP: Pt = [14, 6];

const T: Pt = [21, 3]; // plane nose
const B: Pt = [14, 21.3]; // keel
const I: Pt = [10, 14]; // inner fold
const L: Pt = [2.7, 10]; // wingtip

export const ARROW: Shape = [
  // the chevron, as a loop that runs out and back along each barb
  stroke(C, run(C, LO, LEAD), run(LO, C, UNDER), run(C, UP, TRAIL), run(UP, C)),
  stroke([4, 12], run([4, 12], [20, 12], SPINE)),
  stroke([8, 12], run([8, 12], [16, 12])),
];

export const PLANE: Shape = [
  stroke(T, run(T, B, LEAD), run(B, I, UNDER), run(I, L, TRAIL), run(L, T)),
  stroke(I, run(I, T, SPINE)),
  stroke([13, 11], run([13, 11], [18, 6])),
];

export const BALLOON: Shape = [
  stroke(
    [12, 2],
    [16.418, 2, 20, 5.582, 20, 10], // envelope, upper right
    [20, 12.774, 17.347, 15.831, 15, 18], // lower right, into the basket
    run([15, 18], [15, 21]),
    [15, 21.552, 14.552, 22, 14, 22],
    run([14, 22], [10, 22]),
    [9.448, 22, 9, 21.552, 9, 21],
    run([9, 21], [9, 18]),
    [6.653, 15.831, 4, 12.774, 4, 10], // lower left
    [4, 5.582, 7.582, 2, 12, 2], // upper left, back to the crown
  ),
  stroke(
    [10, 14],
    [8.31, 9.288, 9.076, 5.803, 10, 2.398],
    run([10, 2.398], [14, 2.398]),
    [15.19, 6.265, 15.469, 10.133, 14, 14],
  ),
  stroke([5.5, 14], run([5.5, 14], [18.5, 14])),
];

const n = (v: number | undefined = 0) => String(Math.round(v * 1000) / 1000);

export const toD = (s: Stroke): string => {
  let d = `M${n(s[0])} ${n(s[1])}`;
  for (let i = 2; i < s.length; i += 6) {
    d += `C${n(s[i])} ${n(s[i + 1])} ${n(s[i + 2])} ${n(s[i + 3])} ${n(s[i + 4])} ${n(s[i + 5])}`;
  }
  return d;
};
