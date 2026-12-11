// Text cycler: a staggered, per-character blur hand-off between two strings. Each character
// slot of the outgoing text blurs away while the incoming text's character in the same slot
// blurs in, sweeping left to right (styles/text-cycler.scss).
//
// Exposed as `window.gsTextCycler` so other scripts can drive any element:
//   swap(el, text, options?)  hand `el`'s text over to `text`
//   restore(el, options?)     hand it back to the text it had before the first swap
//   reveal(el, options?)      blur `el`'s own text in from nothing; returns the ms it takes
// Elements rendered by the TextCycler component (`[data-tc-words]`) cycle on their own.

type CyclerOptions = { stagger?: number; duration?: number; blur?: number };
type Cycler = {
  swap(el: HTMLElement, text: string, options?: CyclerOptions): void;
  restore(el: HTMLElement, options?: CyclerOptions): void;
  reveal(el: HTMLElement, options?: CyclerOptions): number;
};

const DEFAULTS = { stagger: 32, duration: 420, blur: 8 };
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

function layer(text: string, mode: "static" | "in" | "out", stagger: number): HTMLSpanElement {
  const span = document.createElement("span");
  span.className = `tc-layer tc-${mode}`;
  span.setAttribute("aria-hidden", "true");
  Array.from(text).forEach((ch, i) => {
    // Spaces stay plain text: nothing to animate, and the line may still wrap there.
    if (ch === " ") {
      span.append(" ");
      return;
    }
    const c = document.createElement("span");
    c.className = "tc-char";
    c.textContent = ch;
    if (mode !== "static") c.style.animationDelay = `${i * stagger}ms`;
    span.appendChild(c);
  });
  return span;
}

// The `.tc` box that holds the layers: `el` itself when it is one, otherwise one put inside
// `el` in place of its text (the text is kept for `restore`).
function box(el: HTMLElement): HTMLElement {
  if (el.classList.contains("tc")) return el;
  const existing = el.querySelector<HTMLElement>(":scope > .tc");
  if (existing) return existing;
  const text = (el.textContent ?? "").trim();
  const tc = document.createElement("span");
  tc.className = "tc";
  tc.dataset.tcOrigin = text;
  tc.dataset.tcText = text;
  const sr = document.createElement("span");
  sr.className = "tc-sr";
  sr.textContent = text;
  tc.append(sr, layer(text, "static", 0));
  el.replaceChildren(tc);
  return tc;
}

function swap(el: HTMLElement, text: string, options: CyclerOptions = {}) {
  const { stagger, duration, blur } = { ...DEFAULTS, ...options };
  const tc = box(el);
  if (tc.dataset.tcOrigin === undefined) tc.dataset.tcOrigin = tc.dataset.tcText ?? "";
  if (tc.dataset.tcText === text) return;

  const step = reduced.matches ? 0 : stagger;
  tc.style.setProperty("--tc-duration", `${reduced.matches ? 200 : duration}ms`);
  tc.style.setProperty("--tc-blur", `${blur}px`);

  // Only the latest hand-off matters: drop anything still leaving, send the current text out.
  tc.querySelectorAll(":scope > .tc-out").forEach((n) => n.remove());
  const current = tc.querySelector<HTMLElement>(":scope > .tc-layer:not(.tc-out)");
  const previous = tc.dataset.tcText ?? "";
  if (current) current.replaceWith(layer(previous, "out", step));
  tc.appendChild(layer(text, "in", step));
  tc.dataset.tcText = text;
  const sr = tc.querySelector(":scope > .tc-sr");
  if (sr) sr.textContent = text;

  const len = Math.max(Array.from(previous).length, Array.from(text).length);
  const gen = String(Number(tc.dataset.tcGen ?? 0) + 1);
  tc.dataset.tcGen = gen;
  window.setTimeout(
    () => {
      if (tc.dataset.tcGen === gen)
        tc.querySelectorAll(":scope > .tc-out").forEach((n) => n.remove());
    },
    len * step + duration + 50,
  );
}

function restore(el: HTMLElement, options?: CyclerOptions) {
  const tc = el.classList.contains("tc") ? el : el.querySelector<HTMLElement>(":scope > .tc");
  if (tc?.dataset.tcOrigin !== undefined) swap(el, tc.dataset.tcOrigin, options);
}

// The text arrives from nothing: its layer takes its full space at once (so the line never
// shifts) and each character blurs in, left to right.
function reveal(el: HTMLElement, options: CyclerOptions = {}): number {
  const { stagger, duration, blur } = { ...DEFAULTS, ...options };
  const tc = box(el);
  const text = tc.dataset.tcText ?? "";
  const step = reduced.matches ? 0 : stagger;
  const ms = reduced.matches ? 200 : duration;
  tc.style.setProperty("--tc-duration", `${ms}ms`);
  tc.style.setProperty("--tc-blur", `${blur}px`);
  tc.querySelectorAll(":scope > .tc-layer").forEach((n) => n.remove());
  tc.appendChild(layer(text, "in", step));
  return Array.from(text).length * step + ms;
}

const cycler: Cycler = { swap, restore, reveal };
(window as unknown as { gsTextCycler: Cycler }).gsTextCycler = cycler;

// Component-rendered cyclers: step through `data-tc-words` every `data-tc-interval` ms.
document.addEventListener("nav", () => {
  const timers: number[] = [];
  document.querySelectorAll<HTMLElement>(".tc[data-tc-words]").forEach((tc) => {
    let words: string[] = [];
    try {
      words = JSON.parse(tc.dataset.tcWords ?? "[]");
    } catch {
      return;
    }
    if (words.length < 2 || tc.dataset.tcPaused === "true") return;
    const options: CyclerOptions = {
      stagger: Number(tc.dataset.tcStagger) || undefined,
      duration: Number(tc.dataset.tcDuration) || undefined,
      blur: Number(tc.dataset.tcBlur) || undefined,
    };
    let index = 0;
    timers.push(
      window.setInterval(
        () => {
          index = (index + 1) % words.length;
          swap(tc, words[index] ?? "", options);
        },
        Number(tc.dataset.tcInterval) || 2000,
      ),
    );
  });
  window.addCleanup?.(() => timers.forEach(clearInterval));
});
