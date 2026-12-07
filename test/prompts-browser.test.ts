import { describe, expect, it, vi } from "vitest";
import { parseHTML } from "linkedom";
import { buildSync } from "esbuild";
import { runInNewContext } from "node:vm";
import enUS from "../src/i18n/locales/en-US";

const script = buildSync({
  entryPoints: ["src/components/scripts/prompts.inline.ts"],
  bundle: true,
  write: false,
  format: "iife",
  platform: "browser",
}).outputFiles[0]!.text;

function browser(source: string) {
  const { window, document } = parseHTML(
    '<html><body><div data-gs-prompts><div><button data-prompt-layout="grid"></button><button data-prompt-layout="list"></button></div><div><button data-prompt-preview="source"></button></div><div class="pr-prompt"><pre data-prompt-source></pre><button data-prompt-copy data-prompt-title="Test"></button></div><p class="pr-status"></p></div></body></html>',
  );
  document.querySelector("pre")!.textContent = source;
  document.querySelector<HTMLElement>("[data-gs-prompts]")!.dataset.strings = JSON.stringify(
    enUS.components.prompts,
  );
  const writeText = vi.fn().mockResolvedValue(undefined);
  let cleanup = () => {};
  Object.assign(window, {
    addCleanup: (fn: () => void) => {
      cleanup = fn;
    },
  });
  Object.assign(window.HTMLElement.prototype, {
    focus() {},
    showModal(this: HTMLElement) {
      this.setAttribute("open", "");
    },
    close(this: HTMLElement) {
      this.removeAttribute("open");
      this.dispatchEvent(new window.Event("close"));
    },
  });
  runInNewContext(script, {
    window,
    document,
    navigator: { clipboard: { writeText } },
    AbortController,
  });
  document.dispatchEvent(new window.CustomEvent("nav", { detail: { url: "software/prompts" } }));
  const click = (selector: string) =>
    document.querySelector(selector)!.dispatchEvent(new window.Event("click", { bubbles: true }));
  return { document, window, writeText, click, cleanup: () => cleanup() };
}

describe("prompt browser interactions", () => {
  it("switches layout and source preview and copies exact text", async () => {
    const b = browser("A plain prompt\nsecond line");
    b.click('[data-prompt-layout="list"]');
    b.click('[data-prompt-preview="source"]');
    const mount = b.document.querySelector<HTMLElement>("[data-gs-prompts]")!;
    expect(mount.dataset.layout).toBe("list");
    expect(mount.dataset.preview).toBe("source");
    b.click("[data-prompt-copy]");
    await Promise.resolve();
    expect(b.writeText).toHaveBeenCalledWith("A plain prompt\nsecond line");
    expect(b.document.querySelector("dialog")).toBeNull();
    b.cleanup();
  });
  it("collects unique fields, previews literal values, copies on submit and removes the dialog", async () => {
    const b = browser("Teach {{ topic }} to {{ audience }}. Again: {{ topic }}");
    b.click("[data-prompt-copy]");
    expect(b.writeText).not.toHaveBeenCalled();
    const fields = b.document.querySelectorAll<HTMLTextAreaElement>(".pr-fields textarea");
    expect(fields).toHaveLength(2);
    for (const [i, value] of ["<b>graphs</b>", "beginners"].entries()) {
      fields[i]!.value = value;
      fields[i]!.dispatchEvent(new b.window.Event("input"));
    }
    const result = "Teach <b>graphs</b> to beginners. Again: <b>graphs</b>";
    expect(b.document.querySelector<HTMLTextAreaElement>(".pr-result-label textarea")!.value).toBe(
      result,
    );
    expect(b.document.querySelector("dialog b")).toBeNull();
    b.document
      .querySelector("form")!
      .dispatchEvent(new b.window.Event("submit", { cancelable: true }));
    await new Promise((resolve) => setImmediate(resolve));
    expect(b.writeText).toHaveBeenCalledWith(result);
    expect(b.document.querySelector("dialog")).toBeNull();
    b.cleanup();
  });
  it("reports clipboard errors and removes an open modal during navigation cleanup", async () => {
    const b = browser("Hello {{name}}");
    b.click("[data-prompt-copy]");
    b.writeText.mockRejectedValueOnce(new Error("denied"));
    b.document
      .querySelector("form")!
      .dispatchEvent(new b.window.Event("submit", { cancelable: true }));
    await new Promise((resolve) => setImmediate(resolve));
    expect(b.document.querySelector("dialog [role=status]")!.textContent).toContain(
      "Could not copy",
    );
    b.cleanup();
    expect(b.document.querySelector("dialog")).toBeNull();
  });
});
