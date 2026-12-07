import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types";
// @ts-expect-error inline script is bundled as text
import shellScript from "./scripts/graphsociety.inline.ts";
// @ts-expect-error inline script is bundled as text
import themeScript from "./scripts/graphsociety-theme.inline.ts";

// Frames cannot ship scripts, so the `graphsociety` frame's behaviour (../frames) rides on a
// component that is only declared in the manifest, never placed in a layout: Quartz bundles
// every registered component's scripts site-wide, and they do nothing on pages without
// #gsn-app. Its stylesheet ships unlayered from GraphcraftTransformer, as custom.scss did.
const GraphSocietyShell: QuartzComponent = () => null;
GraphSocietyShell.beforeDOMLoaded = themeScript;
GraphSocietyShell.afterDOMLoaded = shellScript;

export default (() => GraphSocietyShell) satisfies QuartzComponentConstructor;
