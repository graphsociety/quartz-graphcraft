// Home "Write to Graph Society": the glyph after the words is one set of three strokes that
// shapeshifts point for point (send-shapes.ts): arrow at rest, paper plane on hover or focus,
// hot-air balloon on click, which then floats off before the mail client opens. Every morph starts
// from wherever the strokes are, so an interrupted change turns around mid-flight.
// Modified clicks go straight through; with reduced motion the shapes swap and the link opens at once.

import { ARROW, BALLOON, PLANE, type Shape, type Stroke, toD } from "./send-shapes";

const FLIGHT = 1500; // ms from click to mailto
const MORPH = 520; // ms per stroke
const STAGGER = 55; // ms between body, spine and band setting off

// Quick off the mark, a small overshoot, settles: slips into the new shape rather than easing.
const slick = (t: number) => {
  const c = 1.15;
  const u = t - 1;
  const back = 1 + (c + 1) * u * u * u + c * u * u;
  return t < 1 ? 1 - Math.pow(1 - t, 4) * 0.35 - (1 - back) * 0.65 : 1;
};

document.addEventListener("nav", () => {
  const link = document.querySelector<HTMLAnchorElement>(".gs-write a");
  const icon = link?.querySelector<SVGSVGElement>(".gs-write-icon");
  const paths = icon ? [...icon.querySelectorAll<SVGPathElement>("path")] : [];
  if (!link || !icon || paths.length !== 3) return;

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const cur: Stroke[] = ARROW.map((s) => s.slice());
  let target: Shape = ARROW;
  let frame = 0;
  let sending = false;
  const timers: number[] = [];
  let flight: Animation | undefined;

  const draw = () => paths.forEach((p, i) => p.setAttribute("d", toD(cur[i]!)));

  const morph = (to: Shape, squash: Keyframe[] | null = null) => {
    if (to === target) return;
    target = to;
    cancelAnimationFrame(frame);
    if (still.matches) {
      to.forEach((s, i) => (cur[i] = s.slice()));
      draw();
      return;
    }
    const from = cur.map((s) => s.slice());
    const t0 = performance.now();
    const tick = (now: number) => {
      let running = false;
      for (let i = 0; i < 3; i++) {
        const t = Math.min(Math.max((now - t0 - i * STAGGER) / MORPH, 0), 1);
        if (t < 1) running = true;
        const e = slick(t);
        const a = from[i]!;
        const b = to[i]!;
        const c = cur[i]!;
        for (let k = 0; k < a.length; k++) c[k] = a[k]! + (b[k]! - a[k]!) * e;
      }
      draw();
      if (running) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    // The whole glyph gives a little as it changes shape: leans in, gathers, stands back up.
    if (squash) icon.animate(squash, { duration: MORPH + 2 * STAGGER, easing: "ease-out" });
  };

  const LEAN: Keyframe[] = [
    { transform: "none" },
    { transform: "skewX(-10deg) scale(1.08, 0.9)", offset: 0.35 },
    { transform: "skewX(3deg) scale(0.97, 1.03)", offset: 0.7 },
    { transform: "none" },
  ];
  const SLINK: Keyframe[] = [
    { transform: "none" },
    { transform: "skewX(8deg) scale(0.92, 1.06)", offset: 0.35 },
    { transform: "none" },
  ];
  const BILLOW: Keyframe[] = [
    { transform: "none" },
    { transform: "scale(0.82, 1.12)", offset: 0.3 },
    { transform: "scale(1.1, 0.94)", offset: 0.65 },
    { transform: "none" },
  ];

  const engaged = () => link.matches(":hover") || link.matches(":focus-visible");
  const onEnter = () => !sending && morph(PLANE, LEAN);
  const onLeave = () => !sending && !engaged() && morph(ARROW, SLINK);

  const onClick = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (still.matches) return;

    event.preventDefault();
    if (sending) return;
    sending = true;
    link.classList.add("is-sending");
    morph(BALLOON, BILLOW);

    // Once it has filled out: a held breath, then up and away on the drift, thinning as it climbs.
    flight = icon.animate(
      [
        { transform: "translate(0, 0) rotate(0)", opacity: 1 },
        { transform: "translate(0, -0.04em) rotate(-3deg)", opacity: 1, offset: 0.18 },
        {
          transform: "translate(0.06em, -0.6em) rotate(4deg) scale(0.9)",
          opacity: 1,
          offset: 0.55,
        },
        { transform: "translate(0.02em, -1.5em) rotate(-2deg) scale(0.7)", opacity: 0 },
      ],
      {
        duration: FLIGHT - 480,
        delay: 480,
        easing: "cubic-bezier(0.45, 0, 0.7, 1)",
        fill: "forwards",
      },
    );

    timers.push(
      window.setTimeout(() => {
        window.location.href = link.href;
        // The page stays put behind the mail client: the glyph drops back in, ready for another go.
        timers.push(window.setTimeout(land, 800));
      }, FLIGHT),
    );
  };

  const land = () => {
    sending = false;
    link.classList.remove("is-sending");
    cancelAnimationFrame(frame);
    flight?.cancel();
    target = engaged() ? PLANE : ARROW;
    target.forEach((s, i) => (cur[i] = s.slice()));
    draw();
    icon.animate(
      [
        { transform: "translateY(0.3em)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 380, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    );
  };

  link.addEventListener("pointerenter", onEnter);
  link.addEventListener("pointerleave", onLeave);
  link.addEventListener("focus", onEnter);
  link.addEventListener("blur", onLeave);
  link.addEventListener("click", onClick);
  window.addCleanup?.(() => {
    link.removeEventListener("pointerenter", onEnter);
    link.removeEventListener("pointerleave", onLeave);
    link.removeEventListener("focus", onEnter);
    link.removeEventListener("blur", onLeave);
    link.removeEventListener("click", onClick);
    timers.forEach((t) => window.clearTimeout(t));
    cancelAnimationFrame(frame);
    flight?.cancel();
    link.classList.remove("is-sending");
  });
});
