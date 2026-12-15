import { defineConfig } from "vite-plus";
import { resolve } from "node:path";

export default defineConfig({
  base: "/app/",
  resolve: { dedupe: ["lit", "@lit/reactive-element", "lit-html"] },

  build: {
    outDir: "../dist/app",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        strictExecutionOrder: true,
        entryFileNames: chunk => chunk.name === "architecture-document" ? "docs/architecture.js" : "assets/[name]-[hash].js",
      },
      input: [resolve(__dirname, "index.html"), resolve(__dirname, "src/docs/architecture-document.ts")],
    },
  },

  server: {
    fs: {
      allow: [resolve(__dirname, "..")],
    },
  },
});
