// Match Graph's simplifySlug semantics, including folder trailing slashes.
const graphSlug = (slug: string) => slug.replace(/(^|\/)index$/, "$1").replace(/^\//, "") || "/";

export function notesGraphCounts(index: Record<string, { links?: string[] }>) {
  const entries = Object.entries(index);
  const ids = new Set(entries.map(([slug]) => graphSlug(slug)));
  return {
    nodes: ids.size,
    edges: entries.reduce(
      (count, [, file]) =>
        count + (file.links ?? []).filter((slug) => ids.has(graphSlug(slug))).length,
      0,
    ),
  };
}
