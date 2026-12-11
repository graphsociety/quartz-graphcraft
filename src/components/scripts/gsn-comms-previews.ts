import { messageLinks } from "./gsn-comms-markdown";
import type { Embed } from "./gsn-comms-store";
import { siteFor, type OpenGraph } from "./gsn-comms-link-sites";

const plain = (value: unknown) =>
  typeof value === "string"
    ? value
        // eslint-disable-next-line no-control-regex -- control characters are what it strips
        .replace(/[\u0000-\u001f\u007f]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 4096)
    : "";
const webUrl = (value: unknown, base: string) => {
  if (typeof value !== "string" || !value.trim()) return undefined;
  try {
    const u = new URL(value, base);
    return /^https?:$/.test(u.protocol) && !u.username && !u.password ? u.href : undefined;
  } catch {
    return undefined;
  }
};

export const previewColor = (value: unknown) =>
  typeof value === "string" && /^#[\da-f]{6}$/i.test(value) ? value.toLowerCase() : undefined;

// Only raster images are uploaded. Bound the decoded HTTP body as well as the
// declared Content-Length; a preview must not exhaust the message upload budget.
export async function previewImage(response: Response): Promise<Blob | undefined> {
  const type = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ?? "";
  if (!response.ok || !/^image\/(png|jpeg|gif|webp)$/.test(type) || !response.body) return;
  const max = 2 << 20;
  if (Number(response.headers.get("content-length")) > max) {
    await response.body.cancel();
    return;
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > max) {
        await reader.cancel();
        return;
      }
      chunks.push(new Uint8Array(value));
    }
    return size ? new Blob(chunks, { type }) : undefined;
  } finally {
    reader.releaseLock();
  }
}

type HostedPreview = {
  url?: unknown;
  title?: unknown;
  description?: unknown;
  publisher?: unknown;
  color?: unknown;
  theme_color?: unknown;
  logo?: { palette?: unknown[] };
  image?: { url?: unknown; width?: unknown; height?: unknown; alt?: unknown; palette?: unknown[] };
};

// Microlink resolves OGP on its servers. Keep Apron's property names and nested
// image shape, and never turn extracted markup into executable HTML.
export function normalizeHostedPreview(url: string, source: unknown): Embed | undefined {
  if (!source || typeof source !== "object") return;
  const data = source as HostedPreview;
  const canonical = webUrl(data.url, url) ?? url;
  const title = plain(data.title);
  const description = plain(data.description);
  if (!title && !description) return;
  const imageUrl = webUrl(data.image?.url, canonical);
  const dimension = (v: unknown) =>
    typeof v === "number" && Number.isFinite(v) && v > 0 && v <= 16384 ? v : undefined;
  return {
    id: `preview:${url}`,
    kind: "link",
    url: canonical,
    title: title || new URL(canonical).hostname,
    color:
      previewColor(data.theme_color) ??
      previewColor(data.color) ??
      previewColor(data.logo?.palette?.[0]) ??
      previewColor(data.image?.palette?.[0]),
    og: { title, description, site: plain(data.publisher) || new URL(canonical).hostname },
    image: imageUrl
      ? {
          url: imageUrl,
          width: dimension(data.image?.width),
          height: dimension(data.image?.height),
          alt: plain(data.image?.alt),
        }
      : undefined,
  };
}

// Use the message renderer's links so code, wikilinks and markdown punctuation
// have exactly the same meaning in the text and in its previews.
export function previewLinks(text: string): string[] {
  const urls = new Set<string>();
  for (const url of messageLinks(text)) {
    if (url && urls.size < 4) {
      try {
        const u = new URL(url);
        if ((u.protocol === "https:" || u.protocol === "http:") && !u.username && !u.password) {
          u.hash = "";
          urls.add(u.href);
        }
      } catch {
        // Not a URL: no preview.
      }
    }
  }
  return [...urls];
}

// One cache per mounted workspace. Keys include the server, so changing servers
// never reuses their media. Keep requests bounded while links are typed.
export class LinkPreviews {
  private cache = new Map<string, Embed | null>();
  private queue: (() => Promise<void>)[] = [];
  private active = 0;
  private controller = new AbortController();
  private blockedUntil = new Map<string, number>();
  private retryAfter = new Map<string, number>();
  private pending = new Map<
    string,
    { promise: Promise<void>; resolve: () => void; named: Promise<void>; name: () => void }
  >();
  private imageBytes = 0;

  constructor(
    private changed: () => void,
    private request: typeof fetch = (...args) => globalThis.fetch(...args),
  ) {}

  get(server: string, url: string): Embed | undefined {
    let source: URL;
    try {
      source = new URL(url);
    } catch {
      return;
    }
    const host = source.hostname.replace(/^\[|\]$/g, "").toLowerCase();
    if (
      !/^https?:$/.test(source.protocol) ||
      source.username ||
      source.password ||
      host === "localhost" ||
      host.endsWith(".localhost") ||
      host.endsWith(".local") ||
      (!host.includes(".") && !host.includes(":")) ||
      /^(?:0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(host) ||
      host === "::1" ||
      host === "::" ||
      (host.includes(":") && /^(?:fc|fd|fe[89ab]|::ffff:)/.test(host))
    )
      return;
    const key = `${server}\n${url}`;
    if (this.retryAfter.has(key) && Date.now() >= this.retryAfter.get(key)!) {
      this.cache.delete(key);
      this.retryAfter.delete(key);
    }
    const known = this.cache.get(key);
    if (this.cache.has(key)) return known ?? undefined;
    // A bounded cache also bounds how much a single mount can ask the server to fetch.
    if (this.cache.size >= 200 || this.controller.signal.aborted) return;
    this.cache.set(key, null);
    let resolve!: () => void;
    const promise = new Promise<void>((done) => {
      resolve = done;
    });
    // Settles once the card's words are known, before its picture is fetched.
    let name!: () => void;
    const named = new Promise<void>((done) => {
      name = done;
    });
    this.pending.set(key, { promise, resolve, named, name });
    const site = siteFor(source);
    const lookup = site?.match(source);
    this.queue.push(async () => {
      try {
        const signal = AbortSignal.any([this.controller.signal, AbortSignal.timeout(20_000)]);
        let card: Embed | undefined;
        if (Date.now() >= (this.blockedUntil.get("Microlink") ?? 0)) {
          try {
            const endpoint = new URL("https://api.microlink.io");
            endpoint.searchParams.set("url", url);
            endpoint.searchParams.set("prerender", "false");
            endpoint.searchParams.set("palette", "true");
            const response = await this.request(endpoint.href, { credentials: "omit", signal });
            if (response.status === 429) {
              this.blockedUntil.set("Microlink", Date.now() + 10 * 60_000);
            } else if (response.ok) {
              const result = await response.json();
              if (result?.status === "success") card = normalizeHostedPreview(url, result.data);
              // Its daily quota, spent: said in the body, sometimes with a 200.
              else if (result?.code === "ERATE")
                this.blockedUntil.set("Microlink", Date.now() + 10 * 60_000);
            }
          } catch {
            // This provider failed: try the next.
          }
        }
        // Jina's reader, when Microlink is spent or could not read the page.
        if (!card && Date.now() >= (this.blockedUntil.get("Jina") ?? 0)) {
          try {
            const response = await this.request(`https://r.jina.ai/${url}`, {
              credentials: "omit",
              signal,
              headers: { accept: "application/json" },
            });
            if (response.status === 429) {
              this.blockedUntil.set("Jina", Date.now() + 60_000);
            } else if (response.ok) {
              const result = await response.json();
              const data = result?.data;
              if (data && typeof data === "object")
                card = normalizeHostedPreview(url, {
                  url: data.url,
                  title: data.title,
                  description: data.description,
                });
            }
          } catch {
            // This provider failed: try the next.
          }
        }
        // Public APIs remain a fallback when the hosted service is unavailable.
        if (
          !card?.og?.description &&
          lookup &&
          site &&
          Date.now() >= (this.blockedUntil.get(site.name) ?? 0)
        ) {
          try {
            const response = await this.request(lookup.api, {
              credentials: "omit",
              signal,
              headers: lookup.headers,
            });
            if ((site.limited ?? [429]).includes(response.status)) {
              this.blockedUntil.set(site.name, Date.now() + 60_000);
            } else if (response.ok) {
              const og = lookup.preview(await response.json());
              if (og)
                card = {
                  ...card,
                  id: `preview:${url}`,
                  kind: "link",
                  url: card?.url ?? url,
                  title: plain(og.title) || card?.title || source.hostname,
                  og: {
                    ...card?.og,
                    title: plain(og.title) || card?.og?.title,
                    description: plain(og.description) || card?.og?.description,
                    site: plain(og.site_name) || card?.og?.site,
                  },
                };
            }
          } catch {
            // This provider failed: try the next.
          }
        }
        if (card && !this.controller.signal.aborted) {
          this.cache.set(key, card);
          name();
          this.changed();
          if (
            card.image &&
            this.imageBytes < 16 << 20 &&
            Date.now() >= (this.blockedUntil.get("Microlink") ?? 0)
          ) {
            try {
              const proxy = new URL("https://api.microlink.io");
              proxy.searchParams.set("url", url);
              proxy.searchParams.set("prerender", "false");
              proxy.searchParams.set("palette", "true");
              proxy.searchParams.set("embed", "image.url");
              const blob = await previewImage(
                await this.request(proxy.href, { credentials: "omit", signal }),
              );
              if (
                blob &&
                !this.controller.signal.aborted &&
                this.imageBytes + blob.size <= 16 << 20
              ) {
                this.imageBytes += blob.size;
                card.imageFile = blob;
                card.imagePreview = URL.createObjectURL(blob);
              }
            } catch {
              // The card goes without its image.
            }
          }
        }
      } catch {
        // No preview; `finally` schedules a retry.
      } finally {
        if (!this.cache.get(key)) this.retryAfter.set(key, Date.now() + 60_000);
        this.pending.delete(key);
        name();
        resolve();
        if (!this.controller.signal.aborted) this.changed();
      }
    });
    this.pump();
    return;
  }

  async ready(server: string, url: string): Promise<Embed> {
    const existing = this.get(server, url);
    await this.pending.get(`${server}\n${url}`)?.promise;
    if (existing) return this.get(server, url) ?? existing;
    const title = new URL(url).hostname;
    const lookup = siteFor(new URL(url))?.match(new URL(url));
    const og: OpenGraph = lookup?.fallback ?? { title, site_name: title, description: url };
    return (
      this.get(server, url) ?? {
        id: `preview:${url}`,
        kind: "link",
        url,
        title,
        og: { title: og.title, site: og.site_name, description: og.description },
      }
    );
  }

  // The page's own title, as soon as it is known and without waiting on its picture;
  // "" when the page could not be read.
  async title(server: string, url: string): Promise<string> {
    if (!this.get(server, url)) await this.pending.get(`${server}\n${url}`)?.named;
    const card = this.get(server, url);
    if (card) return card.og?.title ?? "";
    try {
      // Unread, a known site still names it from its address (a repository, an article).
      const source = new URL(url);
      return siteFor(source)?.match(source)?.fallback?.title ?? "";
    } catch {
      return "";
    }
  }

  private pump() {
    while (this.active < 3 && this.queue.length) {
      const run = this.queue.shift()!;
      this.active++;
      void run().finally(() => {
        this.active--;
        this.pump();
      });
    }
  }

  dispose() {
    this.queue = [];
    this.controller.abort();
    for (const entry of this.pending.values()) {
      entry.name();
      entry.resolve();
    }
    this.pending.clear();
    for (const card of this.cache.values())
      if (card?.imagePreview) URL.revokeObjectURL(card.imagePreview);
    this.cache.clear();
  }
}
