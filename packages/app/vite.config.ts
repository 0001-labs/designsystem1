import { defineConfig } from 'vite-plus';
import { resolve } from 'node:path';
export default defineConfig({
  resolve: { alias: { '@ds1': resolve(import.meta.dirname, '../../ds1') } },
  plugins: [{
    name: 'preview-imports',
    moduleParsed({ id }) {
      if (id.includes('/@0001-labs/aa/') || /\/extensions\/applike\/(?:index|[234]-\w+\/ds-(?!(?:loading|spacing-handle)\.ts))/.test(id)) {
        throw new Error('Unrelated module in the AppLike guide: ' + id);
      }
    },
  }],
  build: {
    outDir: resolve(import.meta.dirname, '../../website/dist/extensions/applike/preview'),
    emptyOutDir: true,
    lib: { entry: resolve(import.meta.dirname, 'preview.ts'), formats: ['es'], fileName: () => 'app.js', cssFileName: 'app' },
    sourcemap: false,
  },
});
