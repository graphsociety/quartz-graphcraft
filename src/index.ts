export { LandingPage, landingPageMatcher } from "./landing-page";
export { default as LandingBody } from "./components/LandingBody";
// One factory per processing category: Quartz loads the first export that fits each one.
export { GitChangelogPages } from "./changelog";
export { GraphcraftFilter, GraphcraftTransformer } from "./graphcraft";

export type {
  ExampleTransformerOptions,
  ExampleFilterOptions,
  ExampleEmitterOptions,
  LandingPageOptions,
  ChangelogOptions,
} from "./types";

// Re-export shared types from @quartz-community/types
export type {
  QuartzComponent,
  QuartzComponentProps,
  QuartzComponentConstructor,
  StringResource,
  QuartzTransformerPlugin,
  QuartzFilterPlugin,
  QuartzEmitterPlugin,
  QuartzPageTypePlugin,
  QuartzPageTypePluginInstance,
  PageMatcher,
  PageGenerator,
  VirtualPage,
} from "@quartz-community/types";
