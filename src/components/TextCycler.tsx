import style from "./styles/text-cycler.scss";
// @ts-expect-error inline script is bundled as text
import script from "./scripts/text-cycler.inline.ts";

type TextCyclerProps = {
  /** Phrases to cycle through; the first is shown on load. */
  words: string[];
  /** ms between swaps (start to start). Default 2000. */
  interval?: number;
  /** ms delay between neighbouring characters. Default 32. */
  stagger?: number;
  /** ms each character takes to blur in / out. Default 420. */
  duration?: number;
  /** px of blur at the fully hidden state. Default 8. */
  blur?: number;
  /** Render the first phrase only, without cycling. */
  paused?: boolean;
  class?: string;
};

/**
 * Cycles through phrases with a staggered, per-character blur swap: each character slot of the
 * outgoing phrase blurs away while the incoming phrase's character in the same slot blurs in,
 * sweeping left to right.
 *
 * Quartz renders components to static HTML, so this only writes the first phrase and its
 * settings; scripts/text-cycler.inline.ts does the cycling in the browser. The same script
 * exposes `window.gsTextCycler.swap(el, text)` / `.restore(el)` for driving any element, e.g.
 * the explorer's construction notes. Its CSS and script ship site-wide through LandingBody.
 */
export const TextCycler = ({
  words,
  interval = 2000,
  stagger = 32,
  duration = 420,
  blur = 8,
  paused = false,
  class: className = "",
}: TextCyclerProps) => {
  const first = words[0] ?? "";
  return (
    <span
      class={`tc ${className}`.trim()}
      data-tc-words={JSON.stringify(words)}
      data-tc-interval={interval}
      data-tc-stagger={stagger}
      data-tc-duration={duration}
      data-tc-blur={blur}
      data-tc-paused={paused ? "true" : undefined}
      data-tc-text={first}
      data-tc-origin={first}
      aria-live="polite"
    >
      <span class="tc-sr">{first}</span>
      <span class="tc-layer tc-static" aria-hidden="true">
        {Array.from(first).map((ch) => (
          <span class="tc-char">{ch}</span>
        ))}
      </span>
    </span>
  );
};

TextCycler.css = style;
TextCycler.afterDOMLoaded = script as string;

export default TextCycler;
