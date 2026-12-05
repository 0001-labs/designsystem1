import { cpSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { compatibilityExports } from './public-modules.mjs';
import { publicFontSheet, studioFont } from './public-fonts.mjs';

if (!process.env.npm_config_user_agent?.startsWith('pnpm/')) {
  throw new Error('Pack Design system 1 with pnpm so the staged package is used.');
}

const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
const directory = manifest.publishConfig.directory;

rmSync(directory, { recursive: true, force: true });
mkdirSync(directory);
for (const file of ['ds1.js', 'ds1.css', 'ds1', 'dist', 'README.md', 'LICENSE', '.npmignore']) {
  cpSync(file, join(directory, file), { recursive: true, filter: path => !studioFont.test(path) });
}

const fontSheet = join(directory, 'ds1/1-root/coOQgE-fonts/fonts.css');
writeFileSync(fontSheet, publicFontSheet(readFileSync(fontSheet, 'utf8')));

manifest.exports = { ...manifest.exports, ...compatibilityExports('ds1') };
delete manifest.publishConfig.directory;
delete manifest.scripts;
delete manifest.devDependencies;
writeFileSync(join(directory, 'package.json'), JSON.stringify(manifest, null, 2) + '\n');
