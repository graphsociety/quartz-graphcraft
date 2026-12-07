// Same contract as @quartz-community/darkmode: `saved-theme` on <html>, `theme` in
// localStorage, and a `themechange` event, so other Quartz components stay in sync.
type Theme = "light" | "dark";

const root = document.documentElement;
const media = window.matchMedia("(prefers-color-scheme: dark)");

const stored = (): Theme | null => {
  try {
    const value = localStorage.getItem("theme");
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
};
const current = (): Theme => (root.getAttribute("saved-theme") === "dark" ? "dark" : "light");

const sync = (theme: Theme) => {
  document.body?.classList.remove("theme-dark", "theme-light");
  document.body?.classList.add(`theme-${theme}`);
  document
    .querySelectorAll("[data-gs-theme-toggle]")
    .forEach((toggle) => toggle.setAttribute("aria-pressed", String(theme === "dark")));
};

let settle = 0;
const apply = (theme: Theme, persist: boolean) => {
  root.classList.add("gs-theming");
  window.clearTimeout(settle);
  settle = window.setTimeout(() => root.classList.remove("gs-theming"), 600);
  root.setAttribute("saved-theme", theme);
  if (persist) {
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  }
  sync(theme);
  document.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
};

// Runs in <head> before first paint, so the page never flashes the wrong paper.
root.setAttribute("saved-theme", stored() ?? (media.matches ? "dark" : "light"));

document.addEventListener("nav", () => {
  sync(current());
  const toggle = () => apply(current() === "dark" ? "light" : "dark", true);
  const follow = (event: MediaQueryListEvent) => {
    if (!stored()) apply(event.matches ? "dark" : "light", false);
  };
  document.querySelectorAll("[data-gs-theme-toggle]").forEach((button) => {
    button.addEventListener("click", toggle);
    window.addCleanup?.(() => button.removeEventListener("click", toggle));
  });
  media.addEventListener("change", follow);
  window.addCleanup?.(() => media.removeEventListener("change", follow));
});

// Own scope for tsc; the loader strips `export`.
export {};
