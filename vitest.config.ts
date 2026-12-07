import { readFileSync } from "fs";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Mirror tsup's text loader so components can import raw SVG markup.
  plugins: [
    {
      name: "svg-text",
      enforce: "pre",
      load(id) {
        if (id.endsWith(".svg"))
          return `export default ${JSON.stringify(readFileSync(id, "utf8"))}`;
      },
    },
  ],
  test: {
    environment: "node",
    include: ["test/**/*.test.ts"],
    reporters: ["default"],
  },
});
