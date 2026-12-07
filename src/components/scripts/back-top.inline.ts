// The footer's "Back to top": scrolls the page to its very top. Handled here rather than left
// to the `#top` hash, which Quartz's SPA router sends somewhere else down the page.

{
  const onClick = (event: MouseEvent) => {
    const link = (event.target as Element | null)?.closest?.(".gs-back-top");
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    event.stopPropagation();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduce ? "auto" : "smooth" });
    // Drop the hash so a reload starts at the top too.
    if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
  };
  // Bound on each page load, as the other home scripts are; capture phase, ahead of the
  // router's own click handling.
  document.addEventListener("nav", () => {
    document.addEventListener("click", onClick, { capture: true });
    window.addCleanup?.(() => document.removeEventListener("click", onClick, { capture: true }));
  });
}
