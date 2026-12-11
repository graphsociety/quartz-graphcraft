// Home bench: the first time the reader scrolls down to it, its three plates rise into place
// left to right, feed then reservoir then readout, each arrow drawing in as the plate after it
// arrives (styles/home.scss, .gs-bench.is-armed). It starts once half the bench is on screen.
// Once per visit; not at all with reduced motion, or when the bench is already in view as the
// page loads.

const START = 120; // ms after half the bench comes into view
const STEP = 200; // ms between one plate and the next

document.addEventListener("nav", () => {
  const bench = document.querySelector<HTMLElement>(".gs-bench");
  if (!bench || bench.classList.contains("is-armed")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (bench.getBoundingClientRect().top < window.innerHeight) return;

  // Plates and arrows in reading order: an arrow comes in with the plate it points to.
  let plate = 0;
  for (const el of bench.children) {
    const child = el as HTMLElement;
    if (child.classList.contains("gs-bench-fig")) plate++;
    child.style.setProperty("--gs-in-delay", `${START + Math.max(0, plate - 1) * STEP}ms`);
  }
  bench.classList.add("is-armed");

  // The bench itself is observed, not the plates: they start lowered, and would cross the
  // halfway mark late.
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      bench.classList.add("is-in");
    },
    { threshold: 0.5 },
  );
  observer.observe(bench);
  window.addCleanup?.(() => observer.disconnect());
});

// Own scope for tsc; the loader strips `export`.
export {};
