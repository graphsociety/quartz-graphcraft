// The landing page's orb: a rough body turning slowly behind a dot screen. It takes its ink from
// the page, stops while it is out of sight, and holds still when motion is reduced.

const CELLS = 76;
const FRAME = 1000 / 12;
const BAYER = [0, 2, 3, 1];
const dots = Array.from({ length: 64 }, (_, i) => {
  let v = 0;
  for (let k = 0; k < 3; k++) v = v * 4 + BAYER[((((i >> 3) >> k) & 1) << 1) | ((i >> k) & 1)]!;
  return (v + 0.5) / 64;
});

// Value noise on a lattice that repeats every 64.
const lattice = new Float32Array(64 * 64 * 64);
let seed = 5;
for (let i = 0; i < lattice.length; i++)
  lattice[i] = ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const ease = (t: number) => t * t * (3 - 2 * t);
function noise(x: number, y: number, z: number): number {
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const [u, v, w] = [ease(x - i), ease(y - j), ease(z - k)];
  const at = (a: number, b: number, c: number) =>
    lattice[((i + a) & 63) + ((j + b) & 63) * 64 + ((k + c) & 63) * 4096]!;
  const row = (b: number, c: number) => at(0, b, c) * (1 - u) + at(1, b, c) * u;
  const plane = (c: number) => row(0, c) * (1 - v) + row(1, c) * v;
  return plane(0) * (1 - w) + plane(1) * w;
}

document.addEventListener("nav", () => {
  const canvas = document.querySelector<HTMLCanvasElement>("[data-gs-orb]");
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;
  canvas.width = canvas.height = CELLS;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let turn = 0.6;
  let last = 0;
  let frame = 0;
  let seen = true;

  const draw = () => {
    const ink = getComputedStyle(canvas)
      .color.match(/[\d.]+/g)!
      .map(Number);
    // On a dark field the dots are light, so they fall where it is lit.
    const dark = ink[0]! + ink[1]! + ink[2]! > 380;
    const image = ctx.createImageData(CELLS, CELLS);
    const r = CELLS / 2 - 1;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    for (let y = 0; y < CELLS; y++)
      for (let x = 0; x < CELLS; x++) {
        const px = (x - CELLS / 2 + 0.5) / r;
        const py = (y - CELLS / 2 + 0.5) / r;
        const d = px * px + py * py;
        if (d > 1) continue;
        const pz = Math.sqrt(1 - d);
        const [qx, qz] = [px * c + pz * s, pz * c - px * s];
        const rough =
          noise(qx * 3 + 20, py * 3 + 20, qz * 3 + 20) * 0.6 +
          noise(qx * 7 + 9, py * 7 + 9, qz * 7 + 9) * 0.4;
        const lit =
          Math.max(0, -0.55 * px - 0.6 * py + 0.58 * pz) * 0.95 + (rough - 0.5) * 0.75 + 0.1;
        if ((dark ? lit : 1 - lit) <= dots[(y & 7) * 8 + (x & 7)]!) continue;
        image.data.set([ink[0]!, ink[1]!, ink[2]!, 255], (y * CELLS + x) * 4);
      }
    ctx.putImageData(image, 0, 0);
  };
  const step = (now: number) => {
    frame = requestAnimationFrame(step);
    if (now - last < FRAME) return;
    turn += Math.min(now - last, 200) * 0.00018;
    last = now;
    draw();
  };
  const run = () => {
    cancelAnimationFrame(frame);
    draw();
    if (seen && !still.matches) frame = requestAnimationFrame(step);
  };
  const watch = new IntersectionObserver(([entry]) => {
    seen = !!entry?.isIntersecting;
    run();
  });
  watch.observe(canvas);
  still.addEventListener("change", run);
  document.addEventListener("themechange", run);
  run();
  window.addCleanup?.(() => {
    cancelAnimationFrame(frame);
    watch.disconnect();
    still.removeEventListener("change", run);
    document.removeEventListener("themechange", run);
  });
});
