import { describe, expect, it } from "vitest";
import { similarLinks } from "../src/util/similar-links";

const link = (id: string, tags: string[], url = `https://example.com/${id}`) => ({ id, tags, url });

describe("similar links", () => {
  it("ranks shared tags ahead of single matches and breaks ties by overlap", () => {
    const selected = link("selected", ["bio", "physics", "math"]);
    const broad = link("broad", ["bio", "physics", "tech", "science"]);
    const close = link("close", ["bio", "physics"]);
    const single = link("single", ["math"]);
    expect(
      similarLinks(selected, [single, broad, selected, close]).map(({ link }) => link.id),
    ).toEqual(["close", "broad", "single"]);
  });

  it("excludes unrelated links and repeated URLs, including copies of the selection", () => {
    const selected = link("selected", ["math"]);
    const match = link("match", ["math", "math"]);
    const results = similarLinks(selected, [
      selected,
      link("copy", ["math"], selected.url),
      link("unrelated", ["bio"]),
      match,
      link("duplicate", ["math"], match.url),
    ]);
    expect(results).toHaveLength(1);
    expect(results[0]!.shared).toEqual(["math"]);
    expect(similarLinks(link("untagged", []), [match])).toEqual([]);
    expect(similarLinks(selected, [match], 0)).toEqual([]);
  });
});
