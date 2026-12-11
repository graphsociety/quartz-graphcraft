import type { QuartzComponent } from "@quartz-community/types";
import style from "./styles/hairline.scss";
// @ts-expect-error inline script is bundled as text
import mountScript from "./scripts/hairline-mount.inline.ts";
import kernel from "./hairline/kernel.js?raw";
import gel from "./hairline/gel.js?raw";
import readout from "./hairline/readout.js?raw";
import feed from "./hairline/feed.js?raw";

// A Hairline figure on a lab-notebook plate: four corner labels, the stage between them.
// The kernel and each figure ship verbatim (they are made and checked with the
// hairline-create skill); the figure's `hairline({...})` call is routed to the mount script.
const figureScript = (source: string) => `((hairline) => {\n${source}\n})(window.gsHairline);`;

type Corners = { fig: string; title: string; caption: string; spec: string };

const Plate = ({ name, fig, title, caption, spec }: Corners & { name: string }) => (
  <figure class="gs-plate" data-gs-hairline={name}>
    <span class="gs-plate-tag gs-plate-tl">{fig}</span>
    <span class="gs-plate-tag gs-plate-tr">{title}</span>
    <div class="gs-plate-stage" data-gs-hairline-stage />
    <figcaption class="gs-plate-tag gs-plate-bl">{caption}</figcaption>
    <span class="gs-plate-tag gs-plate-br" data-gs-hairline-read aria-live="polite">
      {spec}
    </span>
  </figure>
);

/** The reservoir: silver nanoparticles suspended in gel; filaments grow from the pad under the pointer to another pad. */
export const ReservoirPlate = () => (
  <Plate
    name="gel"
    fig="Fig 1.2"
    title="Reservoir"
    caption="Ag nanoparticles in polymer gel"
    spec="5 pads · 3D"
  />
);

/** The readout layer: pulses leave the nanoparticle gel and course down six wires into their channels. */
export const ReadoutPlate = () => (
  <Plate
    name="readout"
    fig="Fig 1.3"
    title="Readout"
    caption="Six-channel readout"
    spec="Ag · gel"
  />
);

/** The feed: six input lines converge on the electrode array; signals run in and hop through it. */
export const FeedPlate = () => (
  <Plate
    name="feed"
    fig="Fig 1.1"
    title="Feed"
    caption="Six-line input"
    spec="6 × 6 · electrodes"
  />
);

const HairlineFigures: QuartzComponent = ReservoirPlate;

HairlineFigures.css = style;
HairlineFigures.afterDOMLoaded = [
  kernel,
  mountScript,
  figureScript(gel),
  figureScript(readout),
  figureScript(feed),
].join("\n;\n");

export default HairlineFigures;
