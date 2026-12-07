import type { QuartzComponent } from "@quartz-community/types";
import luminousRaw from "../assets/gs-mark-luminous.svg";
import { inlineLuminous } from "../util/svg";
import style from "./styles/construction.scss";
// @ts-expect-error inline script is bundled as text
import script from "./scripts/construction.inline.ts";

const sheet = inlineLuminous(luminousRaw);

/** `view: construction` — the luminous construction sheet with the page title beneath it. */
const ConstructionView: QuartzComponent = ({ fileData }) => {
  const title = String(fileData.frontmatter?.title ?? "Graph Society");
  return (
    <main id="main" class="gs-lum" data-gs-construction>
      <a class="gs-lum-back" href="/" aria-label="Back to the previous page">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
        <span>Back</span>
      </a>
      <a class="gs-lum-home" href="/" aria-label="Home">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 11l8-7 8 7M6 9.5V20h4.5v-5.5h3V20H18V9.5" />
        </svg>
      </a>
      <div class="gs-lum-stage">
        <div class="gs-lum-sheet-slot" dangerouslySetInnerHTML={{ __html: sheet }} />
        <canvas class="gs-lum-rays" aria-hidden="true" />
      </div>
      <header class="gs-lum-caption">
        <p class="gs-lum-kicker">This article is under construction.</p>
        <h1 class="gs-lum-title">{title}</h1>
      </header>
      <button type="button" class="gs-lum-replay">
        Replay
      </button>
    </main>
  );
};

ConstructionView.css = style;
ConstructionView.afterDOMLoaded = script;

export default ConstructionView;
