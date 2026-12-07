import { defineConfig, type Options } from "tsup";
import type { Plugin } from "esbuild";
import path from "path";
import { validateManifest } from "./src/build/validate-manifest";

validateManifest();

/**
 * Esbuild plugin that bundles `.inline.ts` files into browser-ready JavaScript strings.
 *
 * Problem: Inline scripts are embedded as raw text into `<script>` tags in the browser.
 * The previous text-loader read `.inline.ts` files verbatim, meaning TypeScript syntax
 * (type annotations, `as` casts, non-null assertions, interfaces) survived into the
 * browser and caused parse errors.
 *
 * Solution: Use `esbuild.build()` to transpile TypeScript and bundle local/npm imports
 * into a single self-contained script. The result is returned as a text string that can
 * be safely injected into a `<script>` tag.
 *
 * This mirrors Quartz v5's own `inline-script-loader` in `quartz/cli/handlers.js`.
 */
const inlineScriptPlugin: Plugin = {
  name: "inline-script-loader",
  setup(parentBuild) {
    const absWorkingDir = parentBuild.initialOptions.absWorkingDir ?? process.cwd();

    // Files read on the side, by the nested esbuild builds and by sass: the modules an inline
    // script imports and a stylesheet's @use partials. esbuild never sees them, so they are
    // missing from the metafile, and `tsup --watch` skips any change to a file that is not in
    // it: editing gsn-comms.ts or chat/_feed.scss rebuilt nothing. onEnd lists them as inputs.
    const sideInputs = new Set<string>();
    const noteSideInput = (file: string) => {
      const rel = path.relative(absWorkingDir, file).split(path.sep).join("/");
      if (!rel.startsWith("..") && !rel.includes("node_modules/")) sideInputs.add(rel);
    };
    parentBuild.onStart(() => {
      sideInputs.clear();
    });
    parentBuild.onEnd((result) => {
      if (!result.metafile) return;
      for (const file of sideInputs) result.metafile.inputs[file] ??= { bytes: 0, imports: [] };
    });

    // SCSS files are compiled to CSS via sass, matching Quartz v5 core behavior
    parentBuild.onLoad({ filter: /\.scss$/ }, async (args) => {
      const sass = await import("sass");
      const { fileURLToPath } = await import("url");
      const result = sass.compile(args.path);
      for (const url of result.loadedUrls)
        if (url.protocol === "file:") noteSideInput(fileURLToPath(url));
      return { contents: result.css, loader: "text" };
    });

    // Inline TypeScript files are transpiled + bundled for the browser
    parentBuild.onLoad({ filter: /\.inline\.ts$/ }, async (args) => {
      const esbuild = await import("esbuild");
      const fs = await import("fs");
      let text = await fs.promises.readFile(args.path, "utf8");

      // Strip export statements that were added for the module system —
      // inline scripts run in a <script> tag, not as ES modules
      text = text.replace(/^export default /gm, "");
      text = text.replace(/^export /gm, "");

      const resolveDir = path.dirname(args.path);
      const sourcefile = path.relative(absWorkingDir, args.path);

      const result = await esbuild.build({
        stdin: {
          contents: text,
          loader: "ts",
          resolveDir,
          sourcefile,
        },
        write: false,
        bundle: true,
        minify: true,
        platform: "browser",
        format: "esm",
        target: "es2020",
        sourcemap: false,
        metafile: true,
        // Preserve dynamic CDN imports (e.g. graph plugin loading d3/pixi from CDN)
        external: ["http://*", "https://*"],
      });

      // The nested build runs from the same working directory, so its inputs are relative to it.
      for (const input of Object.keys(result.metafile?.inputs ?? {}))
        if (input !== "<stdin>") noteSideInput(path.resolve(absWorkingDir, input));

      const js = result.outputFiles?.[0]?.text;
      if (!js) throw new Error(`inline-script-loader: no JS output for ${args.path}`);

      return {
        contents: js,
        loader: "text",
      };
    });
  },
};

/**
 * `import text from "./file?raw"`: the file's contents as a string, as Vite (and so Vitest)
 * already does. Used for the vendored Hairline kernel and its figures, which must ship
 * byte-for-byte as classic scripts rather than be bundled as modules.
 */
const rawTextPlugin: Plugin = {
  name: "raw-text-loader",
  setup(build) {
    build.onResolve({ filter: /\?raw$/ }, (args) => ({
      path: path.resolve(args.resolveDir, args.path.slice(0, -"?raw".length)),
      namespace: "raw-text",
    }));
    build.onLoad({ filter: /.*/, namespace: "raw-text" }, async (args) => {
      const fs = await import("fs");
      return { contents: await fs.promises.readFile(args.path, "utf8"), loader: "text" };
    });
  },
};

/**
 * Singleton externals: packages that MUST be the same instance at runtime
 * across all plugins and the Quartz host. Everything else gets bundled.
 */
const SINGLETON_EXTERNALS = [
  "preact",
  "preact/hooks",
  "preact/jsx-runtime",
  "preact/compat",
  "@jackyzha0/quartz",
  "@jackyzha0/quartz/*",
  "vfile",
  "vfile/*",
  "unified",
];

const shared: Options = {
  format: ["esm"],
  target: "es2022",
  outDir: "dist",
  platform: "node",
  noExternal: [/.*/],
  external: SINGLETON_EXTERNALS,
  banner: {
    js: 'import { createRequire } from "module"; const require = createRequire(import.meta.url);',
  },
};

export default defineConfig((options) => [
  {
    entry: {
      index: "src/index.ts",
      types: "src/types.ts",
      "components/index": "src/components/index.ts",
      "frames/index": "src/frames/index.ts",
    },
    ...shared,
    dts: true,
    tsconfig: "tsconfig.build.json",
    sourcemap: true,
    // In watch mode Quartz must be able to load the last bundle while tsup rebuilds.
    // A one-off build still cleans stale files other than the separate renderer.
    clean: options.watch ? false : ["**/*", "!excalidraw-render.js"],
    treeshake: true,
    splitting: false,
    esbuildOptions(options) {
      options.jsx = "automatic";
      options.jsxImportSource = "preact";
      options.loader = { ...options.loader, ".svg": "text" };
    },
    esbuildPlugins: [inlineScriptPlugin, rawTextPlugin],
  },
  // The Excalidraw renderer (Excalidraw's exporter plus a small DOM, ~20MB) on its own, so
  // the plugin imports it only when a page embeds a drawing. No source map or types: it is
  // an internal module, loaded by path from src/excalidraw.ts.
  {
    ...shared,
    entry: { "excalidraw-render": "src/excalidraw/render.ts" },
    dts: false,
    sourcemap: false,
    clean: false,
    splitting: false,
    treeshake: true,
    minify: true,
  },
]);
