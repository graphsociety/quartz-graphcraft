import { QuartzPageTypePlugin, PageMatcher, QuartzEmitterPlugin, QuartzFilterPlugin, QuartzTransformerPlugin } from '@quartz-community/types';
export { PageGenerator, PageMatcher, QuartzComponent, QuartzComponentConstructor, QuartzComponentProps, QuartzEmitterPlugin, QuartzFilterPlugin, QuartzPageTypePlugin, QuartzPageTypePluginInstance, QuartzTransformerPlugin, StringResource, VirtualPage } from '@quartz-community/types';
import { LandingPageOptions, ChangelogOptions } from './types.js';
export { ExampleEmitterOptions, ExampleFilterOptions, ExampleTransformerOptions } from './types.js';
export { _ as LandingBody } from './LandingBody-DcyOhdM3.js';

declare const landingPageMatcher: PageMatcher;
declare const LandingPage: QuartzPageTypePlugin<Partial<LandingPageOptions>>;

declare const GitChangelogPages: QuartzEmitterPlugin<Partial<ChangelogOptions>>;

declare const GraphcraftTransformer: QuartzTransformerPlugin<Partial<ChangelogOptions>>;
/** Keeps Excalidraw drawing files off the site: they are sources for embeds, not pages. */
declare const GraphcraftFilter: QuartzFilterPlugin;

export { ChangelogOptions, GitChangelogPages, GraphcraftFilter, GraphcraftTransformer, LandingPage, LandingPageOptions, landingPageMatcher };
