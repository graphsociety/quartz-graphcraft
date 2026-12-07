// Tab strip trace: the strip's bottom hairline is one SVG path that rises into a pulse around
// the active tab, flaring into the stage below so the tab and the note read as one surface.
// Switching tabs slides the pulse whole, never changing its shape, quickly enough to read as the
// tab moving rather than chasing it. Tab labels light up as the surface passes under them.

const NS = "http://www.w3.org/2000/svg";
// Pulse top inset, convex corner radius, concave flare radius.
const TOP = 4;
const CORNER = 1;
const FLARE = 1;
// Slide spring (stiffness, damping ratio): critically damped, settling in about 180ms.
const SLIDE = { k: 650, zeta: 1 };
// A clicked tab draws the pulse this far toward it while its page loads; a click that no page
// arrives to answer lets go after SLIDE_TIMEOUT.
const ANTICIPATE = 4;
const SLIDE_TIMEOUT = 1600;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

type Span = { l: number; w: number };

let bar: HTMLElement | null = null;
let svg: SVGSVGElement | null = null;
let fill: SVGPathElement;
let line: SVGPathElement;
let ticks: SVGGElement;
let observer: MutationObserver | null = null;
let resize: ResizeObserver | null = null;

// Pulse state in the strip's content coordinates, kept across page loads: left edge, velocity
// and width.
let x = 0;
let v = 0;
let w = 0;
let placed = false;
let pending: Span | null = null;
let pendingUntil = 0;
let awakeUntil = 0;
let frame = 0;
let last = 0;

function build(): SVGSVGElement {
  const el = document.createElementNS(NS, "svg");
  el.setAttribute("class", "gsn-trace");
  el.setAttribute("aria-hidden", "true");
  ticks = document.createElementNS(NS, "g");
  ticks.setAttribute("class", "gsn-trace-ticks");
  fill = document.createElementNS(NS, "path");
  fill.setAttribute("class", "gsn-trace-fill");
  line = document.createElementNS(NS, "path");
  line.setAttribute("class", "gsn-trace-line");
  el.append(ticks, fill, line);
  return el;
}

const tabs = () => [
  ...bar!.querySelectorAll<HTMLElement>(":scope > .gsn-tab, :scope > .gsn-tab-gap"),
];
const spanOf = (el: HTMLElement): Span => ({ l: el.offsetLeft, w: el.offsetWidth });

// Where the pulse should rest: the open tab, or while it is being dragged, the slot it would land in.
function measure(): Span | null {
  const on = bar!.querySelector<HTMLElement>(":scope > .gsn-tab.on");
  let at = on && on.offsetWidth ? on : null;
  if (!at && on) at = bar!.querySelector<HTMLElement>(":scope > .gsn-tab-gap");
  return at && at.offsetWidth ? spanOf(at) : null;
}

function target(now: number): Span | null {
  if (pending && now < pendingUntil) return pending;
  pending = null;
  return measure();
}

function spring(p: number, pv: number, to: number, s: typeof SLIDE, dt: number): [number, number] {
  const a = s.k * (to - p) - 2 * s.zeta * Math.sqrt(s.k) * pv;
  pv += a * dt;
  return [p + pv * dt, pv];
}

function draw() {
  const h = bar!.clientHeight;
  const list = tabs();
  const end = list.reduce((m, t) => Math.max(m, t.offsetLeft + t.offsetWidth), bar!.clientWidth);
  svg!.setAttribute("width", String(end));
  svg!.setAttribute("viewBox", `0 0 ${end} ${h}`);

  const base = h - 0.5;
  const on = placed && w >= 1;
  if (!on) {
    line.setAttribute("d", `M0 ${base}H${end}`);
    fill.setAttribute("d", "");
  } else {
    const r = x + w;
    const c = Math.min(CORNER, w / 2);
    // The first tab has no strip to its left to flare into.
    const fl = Math.min(FLARE, Math.max(0, x));
    const fr = FLARE;
    const rise =
      `Q${x} ${base} ${x} ${base - fl}V${TOP + c}Q${x} ${TOP} ${x + c} ${TOP}H${r - c}` +
      `Q${r} ${TOP} ${r} ${TOP + c}V${base - fr}Q${r} ${base} ${r + fr} ${base}`;
    line.setAttribute("d", `M0 ${base}H${x - fl}${rise}H${end}`);
    fill.setAttribute("d", `M${x - fl} ${base}${rise}V${h}H${x - fl}Z`);
  }

  // Hairline ticks between tabs, dissolving where the pulse passes over them; labels light up
  // by how much of the pulse sits under them.
  while (ticks.childElementCount > list.length) ticks.lastElementChild!.remove();
  while (ticks.childElementCount < list.length)
    ticks.appendChild(document.createElementNS(NS, "line"));
  list.forEach((t, i) => {
    const s = spanOf(t);
    const edge = s.l + s.w;
    const tick = ticks.children[i] as SVGLineElement;
    const gap = on ? Math.max(x - FLARE - edge, edge - x - w - FLARE, 0) : 99;
    tick.setAttribute("x1", String(edge - 0.5));
    tick.setAttribute("x2", String(edge - 0.5));
    tick.setAttribute("y1", String(h / 2 - 5));
    tick.setAttribute("y2", String(h / 2 + 5));
    tick.style.opacity = String(Math.min(1, gap / 14));
    if (t.classList.contains("gsn-tab")) {
      const cover = on ? Math.max(0, Math.min(edge, x + w) - Math.max(s.l, x)) / s.w : 0;
      t.style.setProperty("--gsn-lit", cover.toFixed(3));
    }
  });
}

function tick(now: number) {
  frame = 0;
  if (!bar || !bar.isConnected) return;
  // A long frame resumes the slide where it was rather than jumping ahead.
  const dt = Math.min(1 / 30, last ? (now - last) / 1000 : 1 / 60);
  last = now;
  const to = target(now);

  if (to && (!placed || reducedMotion.matches)) {
    [x, v, w] = [to.l, 0, to.w];
    placed = true;
  } else if (to) {
    // Small fixed steps keep the spring stable however long the frame was.
    const n = Math.ceil(dt / 0.004);
    for (let i = 0; i < n; i++) [x, v] = spring(x, v, to.l, SLIDE, dt / n);
    w = to.w;
  }
  draw();

  const settled = !to || (Math.abs(to.l - x) < 0.2 && Math.abs(v) < 2);
  if (settled && to) {
    [x, v] = [to.l, 0];
    draw();
  }
  if (!settled || now < awakeUntil || pending) wake();
  else last = 0;
}

function wake(ms = 0) {
  awakeUntil = Math.max(awakeUntil, performance.now() + ms);
  if (!frame) frame = requestAnimationFrame(tick);
}

// Draws the trace into `strip`, after the tabs are (re)drawn. The pulse moves from wherever it
// last was, also when the SPA morph handed over a new strip element.
export function traceTabs(strip: HTMLElement) {
  if (strip !== bar) {
    observer?.disconnect();
    resize?.disconnect();
    bar = strip;
    svg ??= build();
    // Drag gaps open and close with a transition; follow them until they finish.
    observer = new MutationObserver(() => wake(450));
    observer.observe(strip, { childList: true });
    resize = new ResizeObserver(() => wake());
    resize.observe(strip);
  }
  strip.classList.add("gsn-traced");
  if (svg!.parentNode !== strip || strip.firstChild !== svg) strip.prepend(svg!);
  if (pending) {
    // The rest of the page's scripts run right after this; slide once they are done.
    pendingUntil = Infinity;
    const release = () => {
      pending = null;
      last = 0;
      wake();
    };
    if ("requestIdleCallback" in window) requestIdleCallback(release, { timeout: 80 });
    else setTimeout(release, 16);
  }
  wake();
}

// A click on a tab: the pulse shifts toward it at once, and slides when the page arrives. Sliding
// before then would stall midway, since swapping the page in holds up animation frames.
export function reachTab(tab: HTMLElement) {
  if (!bar || !placed || reducedMotion.matches) return;
  const t = tab.closest<HTMLElement>(".gsn-tab");
  const from = measure();
  if (!t || !from || t.classList.contains("on")) return;
  pending = { l: from.l + (t.offsetLeft < from.l ? -ANTICIPATE : ANTICIPATE), w: from.w };
  pendingUntil = performance.now() + SLIDE_TIMEOUT;
  wake();
}
