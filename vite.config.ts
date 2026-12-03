import { defineConfig } from "vite-plus";

export default defineConfig({
  check: {
    fmt: false,
  },
  fmt: {
    ignorePatterns: [
      ".wrangler/**",
      "dist/**",
      "website/**",
    ],
  },
  lint: {
    ignorePatterns: [
      ".wrangler/**",
      "dist/**",
      "scripts/**",
      "website/**",
    ],
    jsPlugins: [
      {
        name: "vite-plus",
        specifier: "vite-plus/oxlint-plugin",
      },
    ],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    overrides: [
      {
        files: ["ds1/**/ds-*.ts"],
        rules: { "typescript/unbound-method": "off" },
      },
    ],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  test: {
    maxWorkers: 4,
    fileParallelism: !process.env.CI,
    clearMocks: false,
    exclude: ["**/node_modules/**", "**/.git/**"],
  },
  root: ".",
  server: {
    host: true,
  },
  build: {
    outDir: "dist",
    emptyOutDir: false,
  },
  resolve: {
    alias: {
      "design-system-1": "./ds1",
    },
  },
});
