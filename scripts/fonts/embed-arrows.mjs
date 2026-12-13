import { readFileSync, writeFileSync } from 'node:fs';
import { arrowFile, portableArrows } from '../public-fonts.mjs';

const root = new URL('../../ds1/1-root/', import.meta.url);
const bytes = readFileSync(new URL('fonts/Inter-Arrows.woff2', root));
const face = `@font-face {
  font-family: "Inter Arrows";
  src: url("data:font/woff2;base64,${bytes.toString('base64')}") format("woff2"), local("Inter Regular"), local("Inter-Regular")${arrowFile};
  unicode-range: U+2190-21FF, U+27F0-27FF, U+2900-297F, U+2B00-2BFF;
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}`;

function generate(file, content) {
  const url = new URL(file, root);
  if (process.argv.includes('--check')) {
    if (readFileSync(url, 'utf8') !== content) throw new Error(`${file}: run node scripts/fonts/embed-arrows.mjs`);
  } else writeFileSync(url, content);
}

generate('inter-arrows.css', face + '\n');
generate('../extensions/mailkit/inter-arrows.ts', `export default \`${portableArrows(face)}\`\n`);
