import { test } from "vitest";
import assert from "node:assert/strict";
import {
  rangeBetween,
  spanOf,
  threadTitle,
  transcript,
} from "../src/components/scripts/gsn-comms-select";
import { comms, type Message } from "../src/components/scripts/gsn-comms-store";

const at = (h: number, m: number) => new Date(2026, 10, 25, h, m).getTime();
const msg = (
  id: string,
  from: string,
  ms: number,
  text: string,
  more: Partial<Message> = {},
): Message => ({
  id,
  room: "general",
  from: { id: from, name: from },
  at: ms,
  text,
  reactions: new Map(),
  embeds: [],
  log: ms,
  reactionLog: new Map(),
  ...more,
});

test("ranges follow the feed's order either way, and a span fills the gaps", () => {
  const order = ["a", "b", "c", "d"];
  assert.deepEqual(rangeBetween(order, "b", "d"), ["b", "c", "d"]);
  assert.deepEqual(rangeBetween(order, "d", "b"), ["b", "c", "d"]);
  assert.deepEqual(rangeBetween(order, "gone", "b"), ["b"]);
  assert.deepEqual(spanOf(order, new Set(["d", "a"])), order);
  assert.deepEqual(spanOf(order, new Set()), []);
});

test("a thread's title is its first message's first words", () => {
  assert.equal(threadTitle("one two three four five six"), "one two three four five six");
  assert.equal(threadTitle("- first line\nsecond line"), "first line");
  const long = `Hmm, I wonder ${"what molecules ".repeat(24)}compose fluid...`;
  const title = threadTitle(long);
  assert.ok(title.length <= 256 && title.endsWith("…") && !title.includes("molec…"), title);
  assert.equal(threadTitle("see [[notes/gel|the gel]]"), "see the gel");
  assert.equal(threadTitle("  "), "Thread");
});

test("the transcript groups runs, names replies and files, and says what it skips", () => {
  const msgs = [
    msg("1", "ada", at(10, 45), "first"),
    msg("2", "ada", at(10, 46), "second\nline"),
    msg("3", "bob", at(10, 47), "answer", { replyTo: "1" }),
    msg("5", "bob", at(10, 48), "", {
      embeds: [
        { id: "e", kind: "upload", title: "a.png", url: "https://x.example/a.png" },
        { id: "l", kind: "link", title: "card", url: "https://y.example" },
      ],
    }),
  ];
  assert.equal(
    transcript(msgs, {
      order: ["1", "2", "3", "4", "5"],
      nameOf: (m) => (m.from.id === "ada" ? "Ada" : m.from.name),
      find: (id) => msgs.find((m) => m.id === id),
      gap: 5 * 60_000,
    }),
    `Ada (@ada) [2026-11-25 10:45]
first
second
line

bob [2026-11-25 10:47]
> Ada: first
answer

[1 message omitted]

bob [2026-11-25 10:48]
[file: a.png] https://x.example/a.png`,
  );
});

// What a move sends, and the store's private side, as this test reaches them.
type SentParams = {
  room_id: string;
  message_id: string;
  body: { embeds: { embed_id: string }[] };
  reply_to: unknown;
};
type StoreInternals = {
  call: (method: string, params: unknown) => Promise<unknown>;
  me: { id: string } | null;
  rooms: Map<string, { unread: number }>;
  messages: Map<string, { edited?: boolean }[]>;
  addMessages(list: unknown[], arriving: boolean): void;
};

test("a move keeps the body and reply, and an older snapshot does not undo it", async () => {
  const store = comms as unknown as StoreInternals;
  const original = store.call;
  const room = (id: string) => ({ id, title: id, unread: 0, latest: 0, members: new Set() });
  const snap = (room_id: string, log_id: string, more = {}) => ({
    message_id: "1000",
    log_id,
    room_id,
    from: { user_id: "ada" },
    body: { text: "hi", embeds: [{ embed_id: "embed_1", kind: "upload" }] },
    reply_to: { message_id: "900" },
    ...more,
  });
  let params!: SentParams;
  store.call = async (_: string, p: unknown) => ((params = p as SentParams), {});
  store.me = { id: "ada" };
  store.rooms.set("general", room("general"));
  store.rooms.set("thread", room("thread"));
  store.messages.set("general", []);
  try {
    store.addMessages([snap("general", "1000")], false);
    await comms.moveMessage("1000", "thread");
    assert.equal(params.room_id, "thread");
    assert.equal(params.message_id, "1000");
    assert.equal(params.body.embeds[0].embed_id, "embed_1");
    assert.deepEqual(params.reply_to, { message_id: "900" });

    // Moved into a thread not loaded here: gone from the room, and not news in the thread.
    store.addMessages([snap("thread", "2000", { prev_room_id: "general" })], true);
    assert.equal(store.messages.get("general")!.length, 0);
    assert.equal(store.rooms.get("thread")!.unread, 0);
    // The room's older page still holds the snapshot from before the move.
    store.addMessages([snap("general", "1000")], false);
    assert.equal(store.messages.get("general")!.length, 0);
    // The thread's own history shows it, unedited.
    store.messages.set("thread", []);
    store.addMessages(
      [snap("thread", "2000", { prev_room_id: "general", body: { text: "hi" } })],
      false,
    );
    store.addMessages([snap("general", "1000")], false);
    assert.equal(store.messages.get("thread")!.length, 1);
    assert.equal(store.messages.get("thread")![0].edited, false);
    // And moved back, it is in the room alone.
    store.addMessages([snap("general", "3000", { prev_room_id: "thread" })], true);
    assert.equal(store.messages.get("general")!.length, 1);
    assert.equal(store.messages.get("thread")!.length, 0);
  } finally {
    store.call = original;
    store.me = null;
    for (const id of ["general", "thread"]) {
      store.rooms.delete(id);
      store.messages.delete(id);
    }
  }
});
