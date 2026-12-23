import { defineConfig } from "vite-plus";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, posix, relative, resolve } from "path";
import { portableArrows } from "./scripts/public-fonts.mjs";
import { componentIds } from "./ds1/1-root/component-ids";
import { filesUnder, publicModuleFiles } from "./scripts/public-modules.mjs";

const isFeedback = process.env.FEEDBACK === "true";
const isModules = process.env.MODULES === "true";
const source = resolve(__dirname, "ds1");
const outDir = "dist";
const sheetPrefix = "ds1-sheet:";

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

const ownParts = {
  name: "ds1-own-parts",
  enforce: "pre" as const,
  transform(code: string, id: string) {
    const file = relative(source, id).replaceAll("\\", "/");
    if (file.endsWith(".css?inline")) return file.startsWith("1-root/component-") ? null : code.replace(/^@import "\.\/component-metrics\.css";\n/, "");
    if (file === "1-root/define.ts") return code.replace(/^import \{ componentIds \}.*\n/m, "").replace(" = componentIds[name]", "");
    if (!file.endsWith(".ts") || !/\bdefine\(["']ds-/.test(code)) return null;
    return code.replace(/\bdefine\((["'])(ds-[\w-]+)\1,\s*(\w+)\)/g, (call, _quote, tag, name) => componentIds[tag] ? `define("${tag}", ${name}, "${componentIds[tag]}")` : call);
  },
};

const modules = defineConfig({
  plugins: [plainSheets, ownParts],
  css: {
    postcss: {
      plugins: [{
        postcssPlugin: "ds1-portable-fonts",
        Declaration: { src(node) { node.value = portableArrows(node.value); } },
      }],
    },
  },
  build: {
    outDir,
    emptyOutDir: false,
    lib: { entry: Object.fromEntries(publicModuleFiles(source).map((file: string) => [file.replace(/\.(ts|js)$/, ""), resolve(source, file)])), formats: ["es"] },
    minify: false,
    cssMinify: "esbuild",
    target: "es2022",
    rolldownOptions: {
      external: [/^lit(\/|$)/, /^@lit-labs\//],
      output: { preserveModules: true, preserveModulesRoot: source, entryFileNames: "[name].js", chunkFileNames: "[name].js" },
    },
  },
});

export default isModules ? modules : defineConfig({
  plugins: [{
    name: "ds1-core-only",
    moduleParsed({ id }) {
      if (id.replaceAll("\\", "/").includes("/ds1/extensions/")) throw new Error(`Extension imported by core: ${id}`);
    },
  }],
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
    ...(isFeedback ? { rollupOptions: { output: { codeSplitting: false } } } : {}),
    target: "es2022",
  },
  resolve: {
    alias: {
      "design-system-1": resolve(__dirname, "ds1"),
    },
  },
});
