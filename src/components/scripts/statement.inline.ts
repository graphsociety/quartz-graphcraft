// Home premise: the inked sentence starts in the same grey as the one after it, and the first
// scroll into the section inks it word by word, start to end, as far as the reader has scrolled.
// Progress only moves forward: scrolling back up holds what has been inked, and once the last
// word is in, the listener goes. Not at all with reduced motion.

const START = 0.92; // the text's top at this share of the viewport height: nothing inked yet
const END = 0.42; // ...and at this share: every word inked
const SPREAD = 3; // words fading at once

document.addEventListener("nav", () => {
  const text = document.querySelector<HTMLElement>(".gs-statement-text");
  if (!text || text.classList.contains("is-armed")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // The leading text nodes, before the grey span, become one span per word.
  const words: HTMLElement[] = [];
  for (const node of [...text.childNodes]) {
    if (node.nodeType !== Node.TEXT_NODE) break;
    const frag = document.createDocumentFragment();
    for (const part of (node.textContent ?? "").split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        frag.append(part);
        continue;
      }
      const word = document.createElement("i");
      word.className = "gs-ink-word";
      word.textContent = part;
      words.push(word);
      frag.append(word);
    }
    node.replaceWith(frag);
  }
  if (words.length === 0) return;
  text.classList.add("is-armed");

  let progress = 0;
  let frame = 0;
  const paint = () => {
    frame = 0;
    const vh = window.innerHeight;
    const top = text.getBoundingClientRect().top;
    const p = Math.min(1, Math.max(0, (START * vh - top) / ((START - END) * vh)));
    if (p <= progress && progress > 0) return;
    progress = Math.max(progress, p);
    // Word i fades over its own slice of the run; SPREAD words overlap at any moment.
    const span = words.length + SPREAD - 1;
    words.forEach((word, i) => {
      const t = Math.min(1, Math.max(0, (progress * span - i) / SPREAD));
      // A plain percentage: calc() inside color-mix() is not honoured everywhere.
      word.style.setProperty("--ink", `${(42 + 58 * t).toFixed(1)}%`);
    });
    if (progress >= 1) stop();
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(paint);
  };
  const stop = () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  paint();
  window.addCleanup?.(stop);
});

// Own scope for tsc; the loader strips `export`.
export {};
