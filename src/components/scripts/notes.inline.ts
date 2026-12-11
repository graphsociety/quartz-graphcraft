/* eslint-disable no-restricted-syntax -- wired once for the site's life; each page's `nav` needs it */
import { notesGraphCounts } from "../../util/notes-graph";

// Use the same published content index and slug resolution as Quartz Graph.
// allFiles also contains virtual/unpublished pages that aren't graph nodes.
function updateNotesGraphStats() {
  const panel = document.querySelector<HTMLElement>(".notes-graph");
  if (!panel) return;
  void fetchData
    .then((index) => {
      if (!panel.isConnected) return;
      const counts = notesGraphCounts(index as Record<string, { links?: string[] }>);
      const nodeCount = panel.querySelector("[data-notes-graph-nodes]");
      const edgeCount = panel.querySelector("[data-notes-graph-edges]");
      if (nodeCount) nodeCount.textContent = String(counts.nodes);
      if (edgeCount) edgeCount.textContent = String(counts.edges);
    })
    .catch(() => {
      /* Quartz Graph presents the loading error; retain unknown counts. */
    });
}
document.addEventListener("nav", updateNotesGraphStats);
document.addEventListener("render", updateNotesGraphStats);
if (document.readyState !== "loading") updateNotesGraphStats();
else document.addEventListener("DOMContentLoaded", updateNotesGraphStats, { once: true });
