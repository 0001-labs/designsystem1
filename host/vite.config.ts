import { defineConfig } from "vite-plus";
import { fileURLToPath } from "node:url";
export default defineConfig({
  resolve: {
    dedupe: ["lit", "@lit/reactive-element", "lit-html", "@lit-labs/signals"],
  },
  server: { fs: { allow: [fileURLToPath(new URL("../", import.meta.url))] } },
});
