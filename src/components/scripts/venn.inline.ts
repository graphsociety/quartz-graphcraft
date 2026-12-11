// Home definition: the first time the reader scrolls to it, the Venn forms. P draws itself in,
// then U, then A, and the hatching fills where all three meet (styles/home.scss,
// .gs-venn.is-armed). It starts once half the figure is on screen (at once, if it is already
// in view as the page loads), runs once, and stops. Not at all with reduced motion.

document.addEventListener("nav", () => {
  const venn = document.querySelector<SVGSVGElement>(".gs-venn");
  if (!venn || venn.classList.contains("is-armed")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  venn.classList.add("is-armed");
  // Settle the hidden start now: on load the figure may already be in view, and the observer
  // would then add is-in before the browser had computed is-armed, so nothing would transition.
  const ring = venn.querySelector(".gs-venn-ring");
  if (ring) void getComputedStyle(ring).strokeDashoffset;
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      // Two frames on, so the hidden start has been painted and the draw-in transitions.
      requestAnimationFrame(() => requestAnimationFrame(() => venn.classList.add("is-in")));
    },
    { threshold: 0.5 },
  );
  observer.observe(venn);
  window.addCleanup?.(() => observer.disconnect());
});
