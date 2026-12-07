import type { PageMatcher, QuartzPageTypePlugin } from "@quartz-community/types";
import LandingBody from "./components/LandingBody";
import type { LandingPageOptions } from "./types";

const defaults: LandingPageOptions = {
  featuredLimit: 3,
  recentLimit: 6,
  showEditorial: true,
  enableInteraction: true,
  showIntro: false,
};

export const landingPageMatcher: PageMatcher = ({ fileData }) => {
  const frontmatter = fileData.frontmatter as { pageType?: unknown; view?: unknown } | undefined;
  return (
    frontmatter?.pageType === "landing" ||
    frontmatter?.view === "home" ||
    frontmatter?.view === "construction"
  );
};

export const LandingPage: QuartzPageTypePlugin<Partial<LandingPageOptions>> = (userOptions) => {
  const options = { ...defaults, ...userOptions };

  return {
    name: "LandingPage",
    priority: 100,
    match: landingPageMatcher,
    layout: "landing",
    frame: "minimal",
    body: () => LandingBody(options),
  };
};
