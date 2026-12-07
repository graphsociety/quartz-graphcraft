// Mounts Hairline figures (src/components/hairline) into `[data-gs-hairline]` plates. This plays
// the part of the skill's bench page: it makes the stage's svg, hands the figure its read-out,
// and starts it at the middle of its range. Figures register through `window.gsHairline`;
// HairlineFigure.tsx concatenates kernel → this → figure into one script.
// Wired per page on `nav`; each mount is torn down through window.addCleanup.

type Handle = { set: (value: number) => void; destroy: () => void };
type Figure = {
  name: string;
  means: string;
  range: [number, number, number];
  mount: (
    host: { stage: HTMLElement; svg: SVGSVGElement; read: { textContent: string } },
    value: number,
  ) => Handle;
};
type Kernel = {
  inject: (root: Document) => void;
  mk: (tag: string, attrs: Record<string, string>, parent: Element) => SVGSVGElement;
};

declare const HL: Kernel;
declare global {
  interface Window {
    gsHairline?: (figure: Figure) => void;
  }
}

const figures = new Map<string, Figure>();

function mountAll() {
  for (const host of document.querySelectorAll<HTMLElement>("[data-gs-hairline]")) {
    const figure = figures.get(host.dataset.gsHairline ?? "");
    const stage = host.querySelector<HTMLElement>("[data-gs-hairline-stage]");
    const out = host.querySelector<HTMLElement>("[data-gs-hairline-read]");
    if (!figure || !stage || host.dataset.gsHairlineMounted) continue;
    host.dataset.gsHairlineMounted = "";

    HL.inject(document);
    stage.setAttribute("data-hairline", figure.name);
    stage.setAttribute("role", "img");
    stage.setAttribute("aria-label", figure.means);
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);
    // At rest the corner keeps its printed label; otherwise it names what is under the pointer.
    const idle = out?.textContent ?? "";
    let text = "rest";
    const read = {
      get textContent() {
        return text;
      },
      set textContent(value: string) {
        text = value == null ? "" : String(value);
        if (out) out.textContent = text === "rest" ? idle : text;
      },
    };
    const handle = figure.mount({ stage, svg, read }, figure.range[1]);

    window.addCleanup?.(() => {
      handle.destroy();
      stage.removeAttribute("data-hairline");
      if (out) out.textContent = idle;
      delete host.dataset.gsHairlineMounted;
    });
  }
}

// Registration only records the figure: the SPA router's first `nav` mounts it, by which time
// window.addCleanup exists to tear it down again.
if (typeof document !== "undefined") {
  window.gsHairline = (figure) => {
    figures.set(figure.name, figure);
  };
  document.addEventListener("nav", mountAll);
  window.addCleanup?.(() => document.removeEventListener("nav", mountAll));
}

// Own scope for tsc; the loader strips `export`.
export {};
