import { test } from "vitest";
import assert from "node:assert/strict";
import {
  agoWords,
  bareUrl,
  commentTree,
  DOWNVOTE,
  forumScore,
  linkSite,
  linkUrl,
  Tally,
  UPVOTE,
  voteIn,
  withVote,
} from "../src/components/scripts/gsn-comms-forum";

const message = (id: string, user: string, more = {}) => ({
  message_id: id,
  log_id: id,
  room_id: "t",
  from: { user_id: user },
  body: { text: `text ${id}` },
  ...more,
});

test("a tally reads author, comments and votes from the log", () => {
  const t = new Tally("t");
  t.addPage({
    memberships: [{ log_id: "10", members: [{ user: { user_id: "ada" }, joined: true }] }],
    messages: [message("20", "ada"), message("30", "bob"), message("40", "cy")],
    reactions: [
      {
        log_id: "50",
        message_id: "20",
        reactions: [{ from: { user_id: "bob" }, emojis: [UPVOTE, "🎉"] }],
      },
      {
        log_id: "51",
        message_id: "30",
        reactions: [{ from: { user_id: "cy" }, emojis: [UPVOTE] }],
      },
    ],
    last_log_id: "51",
  });
  assert.equal(t.author, "ada");
  assert.equal(t.comments, 2);
  assert.equal(t.points, 1);
  assert.equal(t.voteBy("bob"), 1);
  assert.equal(t.last, 51);
  assert.deepEqual(t.people, ["ada", "bob", "cy"]);
  // Deleted and moved-out messages do not count; an older reaction set does not return.
  t.addPage({
    messages: [
      message("30", "bob", { log_id: "60", deleted: true }),
      message("40", "cy", { log_id: "61", room_id: "general" }),
    ],
    reactions: [
      { log_id: "62", message_id: "20", reactions: [{ from: { user_id: "bob" }, emojis: [] }] },
    ],
  });
  t.setReactions("20", "bob", [UPVOTE], 50);
  assert.equal(t.comments, 0);
  assert.equal(t.points, 0);
});

test("an earlier message moved in becomes the opening one; with none there is none", () => {
  const t = new Tally("t");
  assert.ok(!t.opening);
  assert.equal(t.comments, 0);
  t.addPage({ messages: [message("20", "ada")] });
  t.addMessage(message("5", "bob", { log_id: "70", prev_room_id: "general" }));
  assert.equal((t.opening as { id: string } | undefined)?.id, "5");
});

test("scores favour votes and recency, and labels read as words", () => {
  const now = 1e12;
  const h = 3_600_000;
  assert.ok(forumScore(5, 0, now - h, now) > forumScore(1, 0, now - h, now));
  assert.ok(forumScore(5, 0, now - h, now) > forumScore(5, 0, now - 30 * h, now));
  assert.equal(agoWords(now - 20_000, now), "just now");
  assert.equal(agoWords(now - h, now), "1 hour ago");
  assert.equal(agoWords(now - 49 * h, now), "2 days ago");
  assert.equal(linkSite("https://www.vox.com/a"), "vox.com");
  assert.equal(linkSite("https://github.com/openai/x"), "github.com/openai");
  assert.equal(linkSite("nope"), "");
  assert.equal(bareUrl("https://www.arxiv.org/abs/2603.14133/"), "arxiv.org/abs/2603.14133");
  assert.equal(linkUrl("arxiv.org/abs/1"), "https://arxiv.org/abs/1");
  assert.equal(linkUrl(" http://a.example "), "http://a.example/");
  for (const bad of [
    "",
    "hello",
    "two words.com",
    "javascript:alert(1)",
    "ftp://a.example",
    "https://u:p@a.example",
  ])
    assert.equal(linkUrl(bad), null);
  assert.equal(bareUrl("see https://arxiv.org"), null);
});

test("votes go up or down, one at a time, beside other reactions", () => {
  assert.deepEqual(withVote(["🎉", UPVOTE], -1), ["🎉", DOWNVOTE]);
  assert.deepEqual(withVote(["🎉", DOWNVOTE], 0), ["🎉"]);
  assert.equal(voteIn([UPVOTE, DOWNVOTE]), 0);
  const t = new Tally("t");
  t.addPage({ messages: [message("20", "ada")] });
  t.setReactions("20", "bob", [DOWNVOTE], 30);
  t.setReactions("20", "cy", [DOWNVOTE], 31);
  t.setReactions("20", "dee", [UPVOTE], 32);
  assert.equal(t.points, -1);
  assert.equal(t.ups, 1);
  t.setReactions("20", "eve", [UPVOTE, "🎉"], 33);
  assert.equal(t.ups, 2);
  assert.equal(t.voteBy("bob"), -1);
  // Below nothing, an older one does not rise over a newer.
  assert.ok(forumScore(-5, 0, 0, 1e9) <= forumScore(-5, 0, 1e9, 1e9));
});

test("comments thread under what they answer, best first, folds hiding replies", () => {
  const c = (id: string, at: number, points = 0, replyTo?: string) => ({ id, at, points, replyTo });
  const comments = [
    c("a", 1, 0, "story"),
    c("b", 2, 3),
    c("a1", 3, 0, "a"),
    c("a1x", 4, 0, "a1"),
    c("a2", 5, 2, "a"),
    c("lost", 6, 0, "gone"),
  ];
  const rows = commentTree(comments, "story", new Set());
  assert.deepEqual(
    rows.map((r) => [r.comment.id, r.depth, r.parent, r.root]),
    [
      ["b", 0, "", ""],
      ["a", 0, "", ""],
      ["a2", 1, "a", "a"],
      ["a1", 1, "a", "a"],
      ["a1x", 2, "a1", "a"],
      ["lost", 0, "", ""],
    ],
  );
  assert.equal(rows[1].replies, 3);
  assert.equal(rows[1].next, "lost");
  assert.equal(rows[2].next, "a1");
  const folded = commentTree(comments, "story", new Set(["a"]));
  assert.deepEqual(
    folded.map((r) => r.comment.id),
    ["b", "a", "lost"],
  );
  assert.equal(folded[1].folded, true);
  assert.equal(folded[1].replies, 3);
});
