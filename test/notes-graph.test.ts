import { describe, expect, it } from "vitest";
import { notesGraphCounts } from "../src/util/notes-graph";

describe("notes graph counts", () => {
  it("counts only edges the native Graph can resolve in the published index", () => {
    expect(
      notesGraphCounts({
        "notes/one": { links: ["notes/two", "private/note", "static/image"] },
        "notes/two": { links: ["notes/one"] },
        "notes/isolated": {},
      }),
    ).toEqual({ nodes: 3, edges: 2 });
  });

  it("uses the native Graph's root and folder slug rules", () => {
    expect(
      notesGraphCounts({
        index: {},
        "notes/index": {},
        "notes/one": { links: ["/", "notes/", "notes/index", "notes"] },
      }),
    ).toEqual({ nodes: 3, edges: 3 });
  });
});
