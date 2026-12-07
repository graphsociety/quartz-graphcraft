// Runs in <head> before first paint. Same contract as @quartz-community/darkmode and the
// Graphcraft home: `saved-theme` on <html>, `theme` in localStorage.
const root = document.documentElement;

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

if (!root.hasAttribute("saved-theme")) {
  const stored = read("theme");
  const theme =
    stored === "light" || stored === "dark"
      ? stored
      : window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
  root.setAttribute("saved-theme", theme);
}

// Collapsed explorer is restored before paint so the grid never jumps.
root.classList.toggle("gsn-noside", read("gsn-side") === "closed");
// Likewise the explorer's dragged width (graphsociety.inline.ts clamps what it stores).
const sideWidth = Number(read("gsn-side-w"));
if (sideWidth >= 200 && sideWidth <= 560) root.style.setProperty("--gsn-side-w", `${sideWidth}px`);

// Own scope for tsc; the loader strips `export`.
export {};
