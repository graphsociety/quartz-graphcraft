export { BuildCtx, CSSResource, ChangeEvent, JSResource, PageGenerator, PageMatcher, ProcessedContent, QuartzEmitterPlugin, QuartzEmitterPluginInstance, QuartzFilterPlugin, QuartzFilterPluginInstance, QuartzPageTypePlugin, QuartzPageTypePluginInstance, QuartzPluginData, QuartzTransformerPlugin, QuartzTransformerPluginInstance, StaticResources, VirtualPage } from '@quartz-community/types';

interface ExampleTransformerOptions {
    /** Token used to highlight text, defaults to ==highlight== */
    highlightToken: string;
    /** Add a CSS class to all headings in the rendered HTML. */
    headingClass: string;
    /** Enable remark-gfm for tables/task lists. */
    enableGfm: boolean;
    /** Enable adding slug IDs to headings. */
    addHeadingSlugs: boolean;
}
interface ExampleFilterOptions {
    /** Allow pages marked draft: true to publish. */
    allowDrafts: boolean;
    /** Exclude pages that contain any of these frontmatter tags. */
    excludeTags: string[];
    /** Exclude paths that start with any of these prefixes (relative to content root). */
    excludePathPrefixes: string[];
}
interface ExampleEmitterOptions {
    /** Filename to emit at the site root. */
    manifestSlug: string;
    /** Whether to include the frontmatter block in the manifest. */
    includeFrontmatter: boolean;
    /** Extra metadata to write at the top level of the manifest. */
    metadata: Record<string, unknown>;
    /** Optional hook to transform the emitted manifest JSON string. */
    transformManifest?: (json: string) => string;
    /** Add a custom class to the emitted manifest <script> tag if used in HTML. */
    manifestScriptClass?: string;
}
interface ExampleComponentOptions {
    /** Text to prefix before the title */
    prefix?: string;
    /** Text to suffix after the title */
    suffix?: string;
    /** CSS class name to apply */
    className?: string;
}
interface LandingPageOptions {
    /** Maximum number of automatically selected featured notes. */
    featuredLimit: number;
    /** Maximum number of automatically selected recent notes. */
    recentLimit: number;
    /** Render the Markdown body from the landing page source file. */
    showEditorial: boolean;
    /** Attach the small progressive-enhancement script. */
    enableInteraction: boolean;
    /** Play the full-screen void transmission on a visitor's first landing. */
    showIntro: boolean;
}
interface ChangelogOptions {
    /** Changelog entries per JSON page; the page loads one at a time. */
    changelogPageSize: number;
    /**
     * Repository URL for commit and edit links, e.g. `https://github.com/owner/repo`.
     * Defaults to the `origin` remote; `false` publishes no links.
     */
    changelogRepoUrl?: string | false;
}

export type { ChangelogOptions, ExampleComponentOptions, ExampleEmitterOptions, ExampleFilterOptions, ExampleTransformerOptions, LandingPageOptions };
