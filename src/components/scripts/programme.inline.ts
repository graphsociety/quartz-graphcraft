// Home programme: the first time the list scrolls into view, its lines of inquiry slide up into
// place one after another, and each one's rungs fill in as it lands (styles/home.scss,
// .gs-programme.is-armed). Once per visit; not at all with reduced motion, or when the list is
// already on screen as the page loads.

const START = 280; // ms after the list comes into view
const STEP = 220; // ms between one line and the next

document.addEventListener("nav", () => {
  const list = document.querySelector<HTMLElement>(".gs-programme");
  if (!list || list.classList.contains("is-armed")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (list.getBoundingClientRect().top < window.innerHeight * 0.85) return;

  const items = [...list.querySelectorAll<HTMLElement>(":scope > li")];
  items.forEach((li, i) => {
    li.style.setProperty("--gs-in-delay", `${START + i * STEP}ms`);
    li.querySelectorAll<HTMLElement>(".gs-rungs i").forEach((rung, r) => {
      rung.style.setProperty("--gs-rung", String(r));
    });
  });
  list.classList.add("is-armed");

  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      list.classList.add("is-in");
    },
    { rootMargin: "0px 0px -28% 0px" },
  );
  observer.observe(list);
  window.addCleanup?.(() => observer.disconnect());
});

// Own scope for tsc; the loader strips `export`.
export {};
