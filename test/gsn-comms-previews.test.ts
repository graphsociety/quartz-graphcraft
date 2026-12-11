import { test } from "vitest";
import assert from "node:assert/strict";
import {
  LinkPreviews,
  previewLinks,
  normalizeHostedPreview,
  previewImage,
  previewColor,
} from "../src/components/scripts/gsn-comms-previews";
import {
  comms,
  embedsOf,
  linkEmbedBody,
  linkPreviewExt,
} from "../src/components/scripts/gsn-comms-store";

// What a call sends, and the store's private side, as these tests reach them.
type SentParams = {
  body: { embeds: { kind?: string; title?: string; embed_id?: string }[] };
  ext: { gsn_link_previews: Record<string, Record<string, unknown>> };
};
type StoreInternals = {
  call: (method: string, params: unknown) => Promise<unknown>;
  messages: Map<string, unknown[]>;
};

const server = "wss://chat.example/ws";
const url = "https://github.com/apron-chat/apron-server-go";
const json = (data: unknown) =>
  new Response(JSON.stringify(data), { headers: { "content-type": "application/json" } });

test("previews follow rendered links, ignoring code, duplicates and punctuation", () => {
  assert.deepEqual(
    previewLinks(`Read https://example.com/article. [Paper](https://papers.example/1)
\`https://code.example/\` **https://bold.example/**
\`\`\`
https://fenced.example/
\`\`\`
https://example.com/article#section`),
    ["https://example.com/article", "https://papers.example/1", "https://bold.example/"],
  );
  assert.equal(
    previewLinks(Array.from({ length: 8 }, (_, i) => `https://example.com/${i}`).join(" ")).length,
    4,
  );
});

test("metadata loads through hosted OpenGraph extraction and shares pending requests", async () => {
  const requests: string[] = [];
  const loader = new LinkPreviews(
    () => {},
    async (input, init) => {
      requests.push(String(input));
      assert.equal(init?.credentials, "omit");
      return json({
        status: "success",
        data: {
          url,
          title: "apron-chat/apron-server-go",
          description: "Apron chat server",
          publisher: "GitHub",
        },
      });
    },
  );
  const [first, second] = await Promise.all([loader.ready(server, url), loader.ready(server, url)]);
  assert.deepEqual(requests, [
    `https://api.microlink.io/?url=${encodeURIComponent(url)}&prerender=false&palette=true`,
  ]);
  assert.equal(first.og?.title, "apron-chat/apron-server-go");
  assert.match(first.og?.description ?? "", /Apron chat server/);
  assert.deepEqual(first, second);
  loader.dispose();
});

test("unavailable APIs retain useful URL cards and respect site rate limits", async () => {
  const calls: string[] = [];
  const loader = new LinkPreviews(
    () => {},
    async (input) => {
      const host = new URL(String(input)).hostname;
      calls.push(host);
      return new Response(null, { status: calls.length === 1 || host === "r.jina.ai" ? 429 : 403 });
    },
  );
  const fallback = await loader.ready(server, url);
  assert.equal(fallback.og?.title, "apron-chat/apron-server-go");
  assert.deepEqual(calls, ["api.microlink.io", "r.jina.ai", "api.github.com"]);
  // Every service is rate limited now: nothing more is asked.
  await loader.ready(server, "https://github.com/other/repo");
  const generic = await loader.ready(server, "https://example.com/paper");
  assert.equal(generic.og?.title, "example.com");
  assert.equal(calls.length, 3);
  loader.dispose();
});

test("a spent Microlink quota falls back to Jina's reader for the page title", async () => {
  const calls: string[] = [];
  let images = 0;
  const loader = new LinkPreviews(
    () => {},
    async (input) => {
      const at = new URL(String(input));
      calls.push(at.hostname);
      if (at.searchParams.has("embed")) images++;
      if (at.hostname === "api.microlink.io")
        return json({
          status: "fail",
          code: "ERATE",
          message: "Your daily rate limit has been reached.",
        });
      return json({
        code: 200,
        data: {
          title: "Graph theory - Wikipedia",
          description: "",
          url: "https://en.wikipedia.org/wiki/Graph_theory",
        },
      });
    },
  );
  const page = "https://example.org/graph-theory";
  assert.equal(await loader.title(server, page), "Graph theory - Wikipedia");
  assert.deepEqual(calls, ["api.microlink.io", "r.jina.ai"]);
  // Microlink stays skipped while its quota is spent.
  assert.equal(await loader.title(server, "https://example.org/other"), "Graph theory - Wikipedia");
  assert.deepEqual(calls.slice(2), ["r.jina.ai"]);
  assert.equal(images, 0);
  loader.dispose();
});

test("a page's title is known before its picture is downloaded", async () => {
  let release!: () => void;
  const held = new Promise<void>((done) => (release = done));
  const loader = new LinkPreviews(
    () => {},
    async (input) => {
      if (new URL(String(input)).searchParams.has("embed")) {
        await held;
        return new Response(null, { status: 404 });
      }
      return json({
        status: "success",
        data: {
          url,
          title: "apron-chat/apron-server-go",
          image: { url: "https://example.com/a.png" },
        },
      });
    },
  );
  assert.equal(await loader.title(server, url), "apron-chat/apron-server-go");
  release();
  await loader.ready(server, url);
  loader.dispose();
});

test("an unreadable page on a known site is titled from its address", async () => {
  const loader = new LinkPreviews(
    () => {},
    async () => new Response(null, { status: 500 }),
  );
  assert.equal(await loader.title(server, url), "apron-chat/apron-server-go");
  assert.equal(await loader.title(server, "https://example.com/paper"), "");
  loader.dispose();
});

test("cards survive server og removal using the existing message extension storage", async () => {
  const loader = new LinkPreviews(
    () => {},
    async () =>
      json({
        full_name: "apron-chat/apron-server-go",
        description: "A durable research conversation",
      }),
  );
  const card = await loader.ready(server, url);
  const embed = linkEmbedBody(card);
  const saved = { ...embed, embed_id: "embed_1", og: undefined };
  const restored = embedsOf({ embeds: [saved] }, linkPreviewExt([card]))[0];
  assert.deepEqual(restored.og, card.og);
  assert.equal(restored.id, "embed_1");
  assert.equal(restored.url, url);
  const partial = embedsOf(
    { embeds: [{ ...saved, og: { title: "Server title" } }] },
    linkPreviewExt([card]),
  )[0];
  assert.equal(partial.og?.title, "Server title");
  assert.equal(partial.og?.description, card.og?.description);
  const store = comms as unknown as StoreInternals;
  const original = store.call;
  let params!: SentParams;
  store.call = async (_method: string, value: unknown) => {
    params = value as SentParams;
    return {};
  };
  try {
    await comms.send("general", url, undefined, [], [card]);
    assert.equal(params.body.embeds[0].kind, "link");
    assert.equal(params.body.embeds[0].title, card.title);
    assert.deepEqual(params.ext.gsn_link_previews, linkPreviewExt([card]));
  } finally {
    store.call = original;
    loader.dispose();
  }
});

test("hosted OpenGraph normalization resolves URLs and rejects active media", () => {
  const card = normalizeHostedPreview("https://example.com/article", {
    url: "/canonical",
    title: "Page Title",
    description: "Page description",
    publisher: "Example",
    image: { url: "/image.png", width: 1200, height: 600 },
  })!;
  assert.equal(card.url, "https://example.com/canonical");
  assert.equal(card.og?.description, "Page description");
  assert.equal(card.image?.url, "https://example.com/image.png");
  assert.equal(card.image?.width, 1200);
  assert.equal(
    normalizeHostedPreview(url, { title: "Safe", image: { url: "javascript:alert(1)" } })?.image,
    undefined,
  );
});

test("local and credential-bearing URLs are not disclosed to the hosted provider", async () => {
  const loader = new LinkPreviews(
    () => {},
    async () => {
      assert.fail("private URL sent to provider");
    },
  );
  for (const url of [
    "http://localhost/private",
    "http://127.0.0.1/admin",
    "http://169.254.169.254/metadata",
    "http://[::1]/",
    "https://name:secret@example.com/",
  ]) {
    assert.equal(loader.get(server, url), undefined);
  }
  loader.dispose();
});

test("preview colors reject CSS injection and raster downloads are bounded", async () => {
  assert.equal(previewColor("#AABBCC"), "#aabbcc");
  assert.equal(previewColor("red; background:url(https://bad.example)"), undefined);
  assert.equal(
    (
      await previewImage(
        new Response(new Uint8Array([1, 2, 3]), { headers: { "content-type": "image/png" } }),
      )
    )?.size,
    3,
  );
  assert.equal(
    await previewImage(new Response("<svg/>", { headers: { "content-type": "image/svg+xml" } })),
    undefined,
  );
  assert.equal(
    await previewImage(
      new Response(new Uint8Array((2 << 20) + 1), { headers: { "content-type": "image/png" } }),
    ),
    undefined,
  );
});

test("thumbnail uploads become server-hosted images inside their link card", async () => {
  const store = comms as unknown as StoreInternals;
  const oldCall = store.call,
    oldFetch = globalThis.fetch;
  const card = normalizeHostedPreview(url, {
    title: "Repository",
    description: "Description",
    publisher: "GitHub",
    image: { url: "https://image.example/cover.png", palette: ["#6633aa"] },
  })!;
  card.imageFile = new Blob([new Uint8Array([1, 2, 3])], { type: "image/png" });
  let params!: SentParams,
    puts = 0;
  store.call = async (_: string, p: unknown) => {
    params = p as SentParams;
    return { embeds: [{ embed_id: "image_1", write_url: "https://chat.example/write/secret" }] };
  };
  globalThis.fetch = async (input, init) => {
    assert.equal(String(input), "https://chat.example/write/secret");
    assert.equal(init?.method, "PUT");
    puts++;
    return new Response(null, { status: 201 });
  };
  try {
    await comms.send("general", url, undefined, [], [card]);
    assert.equal(puts, 1);
    assert.equal(params.body.embeds[0].kind, "upload");
    assert.equal(params.ext.gsn_link_previews[url].image_embed_index, 0);
    const body = {
      embeds: [
        {
          kind: "upload",
          embed_id: "image_1",
          url: "https://chat.example/files/1",
          og: { image: { url: "https://chat.example/files/1", width: 1200, height: 600 } },
        },
        { ...params.body.embeds[1], embed_id: "link_1", og: undefined },
      ],
    };
    const parsed = embedsOf(body, params.ext.gsn_link_previews);
    assert.equal(parsed[0].previewImage, true);
    assert.equal(parsed[1].image?.url, "https://chat.example/files/1");
    assert.equal(parsed[1].color, "#6633aa");
    assert.equal(parsed[1].imageEmbedId, "image_1");
    store.messages.set("general", [{ id: "message_1", room: "general", body, embeds: parsed }]);
    store.call = async (_: string, p: unknown) => {
      params = p as SentParams;
      return {};
    };
    await comms.editMessage("message_1", "Edited", [card]);
    assert.equal(params.body.embeds.length, 2);
    assert.equal(params.body.embeds[0].embed_id, "image_1");
    assert.equal(params.ext.gsn_link_previews[url].image_embed_id, "image_1");
    assert.equal(puts, 1);
    await comms.editMessage("message_1", "Removed preview", []);
    assert.equal(params.body.embeds.length, 0);
  } finally {
    store.call = oldCall;
    globalThis.fetch = oldFetch;
    store.messages.delete("general");
  }
});

test("the default fetcher preserves the browser global receiver", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async function (this: unknown) {
    assert.equal(this, globalThis);
    return json({ status: "success", data: { title: "Pricing", description: "Real metadata" } });
  };
  const loader = new LinkPreviews(() => {});
  try {
    assert.equal(
      (await loader.ready(server, "https://fly.io/pricing/")).og?.description,
      "Real metadata",
    );
  } finally {
    loader.dispose();
    globalThis.fetch = original;
  }
});
