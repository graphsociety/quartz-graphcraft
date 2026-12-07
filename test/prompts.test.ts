import { describe, expect, it, vi } from "vitest";
vi.mock("../src/components/scripts/prompts.inline.ts", () => ({ default: "" }));
vi.mock("../src/components/styles/prompts.scss", () => ({ default: "" }));
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { VFile } from "vfile";
import { remarkPrompts } from "../src/prompts";
import { fillPrompt, promptVariables, roman } from "../src/util/prompt-template";

describe("prompt templates", () => {
  it("finds unique variables in appearance order, including dotted names", () => {
    expect(promptVariables("{{ topic }} {{person.name}} {{ topic }}")).toEqual([
      "topic",
      "person.name",
    ]);
  });
  it("inserts values literally without recursively evaluating variables or replacement tokens", () => {
    expect(fillPrompt("{{task}} / {{task}} / {{other}}", { task: "$& {{other}}\n<script>" })).toBe(
      "$& {{other}}\n<script> / $& {{other}}\n<script> / {{other}}",
    );
  });
  it("numbers sections in ascending Roman order", () => {
    expect([1, 4, 9, 14, 49, 99].map(roman)).toEqual(["I", "IV", "IX", "XIV", "XLIX", "XCIX"]);
  });
});

describe("prompts view", () => {
  const parse = async (source: string, view = "prompts") => {
    const file = new VFile(source);
    file.data.frontmatter = { title: "Prompts", view };
    const processor = unified().use(remarkParse).use(remarkPrompts).use(remarkRehype);
    return processor.run(processor.parse(source), file);
  };
  it("preserves prose, linked titles, placeholders and exact prompt text", async () => {
    const tree = await parse(
      "Introduction\n\n## IX. A [title](https://example.org)\n\nNotes\n\n```md prompt\nHello {{ name }}\n\n<script>alert(1)</script>\n```\n\n## Draft\n\ntodo...",
    );
    const json = JSON.stringify(tree);
    expect(json).toContain("Introduction");
    expect(json).toContain("https://example.org");
    expect(json).not.toContain("IX. A");
    expect(json).toContain("Hello {{ name }}\\n\\n<script>alert(1)</script>");
    expect(json).not.toContain('"tagName":"script"');
    expect(json).toContain('"value":"II"');
    expect(json).toContain("todo...");
    expect(json.match(/dataPromptCopy/g)).toHaveLength(1);
  });
  it("does not change other pages", async () => {
    expect(
      JSON.stringify(await parse("## Title\n\n```md prompt\nHello\n```", "links")),
    ).not.toContain("dataGsPrompts");
  });
  it("keeps ordinary code fences as notes", async () => {
    const json = JSON.stringify(await parse("## Title\n\n```md\nnot a prompt\n```"));
    expect(json).toContain("not a prompt");
    expect(json).not.toContain("dataPromptCopy");
  });
});
