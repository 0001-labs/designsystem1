import { copyFileSync } from 'node:fs';
copyFileSync(new URL('../packages/app/index.html', import.meta.url), new URL('../website/dist/extensions/applike/preview/index.html', import.meta.url));
