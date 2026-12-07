type TaggedLink = { id: string; url: string; tags: string[] };

/** Rank distinct URLs by shared tags, breaking ties by proportional overlap. */
export function similarLinks<T extends TaggedLink>(selected: T, links: T[], limit = 8) {
  const tags = new Set(selected.tags);
  const seen = new Set([selected.url]);
  return links
    .filter((link) => link.id !== selected.id && link.url !== selected.url)
    .map((link) => {
      const shared = [...new Set(link.tags)].filter((tag) => tags.has(tag));
      const union = new Set([...tags, ...link.tags]).size;
      return { link, shared, overlap: union ? shared.length / union : 0 };
    })
    .filter(({ shared }) => shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length || b.overlap - a.overlap)
    .filter(({ link }) => {
      if (seen.has(link.url)) return false;
      seen.add(link.url);
      return true;
    })
    .slice(0, limit);
}
