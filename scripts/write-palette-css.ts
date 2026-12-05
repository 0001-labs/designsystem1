import { writeFileSync } from 'node:fs';
import { paletteSheet } from '../ds1/1-root/coaFqi-colours/palette';
writeFileSync(new URL('../ds1/1-root/palette.css', import.meta.url), paletteSheet());
console.log('Palette written to palette.css');
