// Home poem: each line blurs in through the text cycler (window.gsTextCycler.reveal), one after
// another, once the hero has settled. A line starts as the one before it is half in.

const START = 900; // ms, as the hero's lockup and motto finish rising
const OVERLAP = 0.42; // share of a line's reveal before the next one starts
const OPTIONS = { stagger: 22, duration: 520, blur: 8 };

type Reveal = { reveal(el: HTMLElement, options?: object): number };

document.addEventListener("nav", () => {
  const lines = [...document.querySelectorAll<HTMLElement>(".gs-poem .gs-poem-line")];
  const cycler = (window as unknown as { gsTextCycler?: Reveal }).gsTextCycler;
  if (lines.length === 0) return;

  const poem = lines[0]!.closest<HTMLElement>(".gs-poem")!;
  const latin = lines.map((line) => line.textContent?.trim() ?? "");
  let english = false;
  const timers: number[] = [];
  const toggle = () => {
    // Cancel the entrance callbacks so they cannot restore Latin after a click.
    timers.forEach(clearTimeout);
    release();
    english = !english;
    lines.forEach((line, i) => {
      line.style.visibility = "";
      line.textContent = english ? (line.dataset.english ?? latin[i]!) : latin[i]!;
    });
    poem.lang = english ? "en" : "la";
    const label = `Lines after Lucretius, De rerum natura. Translate to ${english ? "Latin" : "English"}`;
    poem.setAttribute("aria-label", label);
    poem.title = english ? "Translate to Latin" : "Translate to English";
  };
  poem.addEventListener("click", toggle);
  window.addCleanup?.(() => poem.removeEventListener("click", toggle));

  // The poem's width is held at its plain-text width for the whole sequence: a line split into
  // per-character spans sets a few px wider (no kerning between them), and the right-aligned
  // block would otherwise drift left and back as each line goes in and returns to plain text.
  // It's measured off a hidden plain-text copy, so it can be taken again whenever the type
  // changes size (web fonts landing, a resize) whatever state the reveal is in.
  const plain = poem.cloneNode(true) as HTMLElement;
  const hold = () => {
    const host = poem.parentElement;
    if (!host) return;
    const pad = getComputedStyle(host);
    const room = host.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);
    plain.style.cssText =
      "position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;width:max-content;animation:none";
    host.appendChild(plain);
    const width = Math.min(plain.getBoundingClientRect().width, room);
    plain.remove();
    poem.style.width = `${Math.ceil(width)}px`;
  };
  let held = true;
  const release = () => {
    held = false;
    poem.style.width = "";
    window.removeEventListener("resize", hold);
  };
  if (!cycler) return;
  hold();
  document.fonts?.ready.then(() => held && hold());
  window.addEventListener("resize", hold);

  // Hidden until each line's turn; the text keeps its place so nothing shifts.
  lines.forEach((line) => (line.style.visibility = "hidden"));
  let at = START;
  let end = 0;
  for (const line of lines) {
    const text = line.textContent ?? "";
    timers.push(
      window.setTimeout(() => {
        line.style.visibility = "";
        const ms = cycler.reveal(line, OPTIONS);
        // Back to plain text once in, so it selects and wraps like any other.
        timers.push(window.setTimeout(() => (line.textContent = text), ms + 60));
      }, at),
    );
    end = at + Array.from(text).length * OPTIONS.stagger + OPTIONS.duration + 60;
    at += Math.round((Array.from(text).length * OPTIONS.stagger + OPTIONS.duration) * OVERLAP);
  }
  // Every line is plain text again by now, at the width that was held.
  timers.push(window.setTimeout(release, end + 50));
  window.addCleanup?.(() => {
    timers.forEach(clearTimeout);
    release();
    lines.forEach((line) => (line.style.visibility = ""));
  });
});

// Own scope for tsc; the loader strips `export`.
export {};
