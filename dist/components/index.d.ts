export { _ as LandingBody } from '../LandingBody-DcyOhdM3.js';
import { QuartzComponent } from '@quartz-community/types';
import * as preact from 'preact';
import '../types.js';

declare const HomeHero: QuartzComponent;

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
declare const TextCycler: {
    ({ words, interval, stagger, duration, blur, paused, class: className, }: TextCyclerProps): preact.JSX.Element;
    css: string;
    afterDOMLoaded: string;
};

declare const _default: () => QuartzComponent;

export { _default as GraphSocietyShell, HomeHero, TextCycler };
