import { defineConfig } from "vite-plus";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, posix, relative, resolve } from "path";
import { filesUnder, publicModuleFiles } from "./scripts/public-modules.mjs";

const isFeedback = process.env.FEEDBACK === "true";
const isModules = process.env.MODULES === "true";
const source = resolve(__dirname, "ds1");
const outDir = "dist";
const sheetPrefix = "ds1-sheet:";

const leanMaps = {
  name: "ds1-lean-maps",
  generateBundle(_options: unknown, bundle: Record<string, { type: string; fileName: string; source?: string | Uint8Array; map?: { sourcesContent?: unknown } | null }>) {
    for (const file of Object.values(bundle)) {
      if (file.type === "chunk" && file.map) delete file.map.sourcesContent;
      if (file.type === "asset" && file.fileName.endsWith(".map") && typeof file.source === "string") {
        const map = JSON.parse(file.source);
        delete map.sourcesContent;
        file.source = JSON.stringify(map);
      }
    }
  },
};

const plainSheets = {
  name: "ds1-plain-sheets",
  enforce: "pre" as const,
  resolveId(id: string, importer?: string) {
    if (!importer || !id.endsWith(".css")) return null;
    return { id: sheetPrefix + relative(source, resolve(dirname(importer), id)), external: true };
  },
  renderChunk(code: string, chunk: { fileName: string }) {
    if (!code.includes(sheetPrefix)) return null;
    const from = posix.dirname(posix.join("dist", chunk.fileName));
    return code.replaceAll(new RegExp(`${sheetPrefix}([^"']+)`, "g"), (_match, sheet) => posix.relative(from, posix.join("ds1", sheet)));
  },
  writeBundle() {
    for (const file of filesUnder(outDir, /\.d\.ts$/) as string[]) {
      const path = resolve(outDir, file);
      const types = readFileSync(path, "utf8");
      const rewritten = types.replace(/^import ["'](\.{1,2}\/[^"']+\.css)["'];$/gm, (_line, sheet) => `import "${posix.relative(posix.dirname(posix.join("dist", file)), posix.join("ds1", posix.dirname(file), sheet))}";`);
      if (rewritten !== types) writeFileSync(path, rewritten);
    }
  },
};

const modules = defineConfig({
  plugins: [plainSheets, leanMaps],
  build: {
    outDir,
    emptyOutDir: false,
    lib: { entry: Object.fromEntries(publicModuleFiles(source).map((file: string) => [file.replace(/\.(ts|js)$/, ""), resolve(source, file)])), formats: ["es"] },
    minify: false,
    sourcemap: true,
    target: "es2020",
    rolldownOptions: {
      external: [/^lit(\/|$)/, /^@lit-labs\//],
      output: { preserveModules: true, preserveModulesRoot: source, entryFileNames: "[name].js", chunkFileNames: "[name].js" },
    },
  },
});

export default isModules ? modules : defineConfig({
  plugins: [leanMaps],
  build: {
    outDir: "dist",
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, isFeedback ? "ds1/1-root/feedback.ts" : "ds1/cdn.ts"),
      name: "DsOne",
      formats: ["es"],
      fileName: () => (isFeedback ? "feedback.js" : "design-system-1.bundle.js"),
    },
    minify: "esbuild",
    sourcemap: true,
    ...(isFeedback ? { rollupOptions: { output: { codeSplitting: false } } } : {}),
    target: "es2020",
  },
  resolve: {
    alias: {
      "design-system-1": resolve(__dirname, "ds1"),
    },
  },
});
