import { test } from "vitest";
import assert from "node:assert/strict";
import { inline, MENTION, setEmojiRenderer } from "../src/components/scripts/gsn-comms-markdown";

setEmojiRenderer((key) => (key === ":graphs:" ? "<img alt=graphs>" : null));

test("a backslash keeps an emoji shortcode as text", () => {
  assert.equal(inline(":graphs:", "view"), "<img alt=graphs>");
  assert.equal(inline("\\:graphs:", "view"), ":graphs:");
  assert.equal(inline("\\:graphs\\:", "view"), ":graphs:");
  // The editor keeps the backslash, as a marker, so the draft is unchanged.
  assert.equal(inline("\\:graphs:", "edit"), '<span class="md-m">\\</span>:graphs:');
});

test("a backslash escapes emphasis and code markers, not letters", () => {
  assert.equal(inline("\\*a*", "view"), "*a*");
  assert.equal(inline("\\`a`", "view"), "`a`");
  assert.equal(inline("a\\b", "view"), "a\\b");
  // Inside code a backslash is text.
  assert.equal(inline("`\\:graphs:`", "view"), "<code>\\:graphs:</code>");
});

test("an escaped @ is not a mention", () => {
  assert.deepEqual(
    [..."@ada \\@bob".matchAll(MENTION)].map((m) => m[1]),
    ["ada"],
  );
});

test("a zero-width space ends a bare URL, so text typed beside a message pill stays text", () => {
  const url = "https://graphsociety.org/chat#m/general/123";
  assert.equal(
    inline(`${url}\u200bnext`, "view"),
    `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>\u200bnext`,
  );
});
