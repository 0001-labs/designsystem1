import { readdirSync } from 'node:fs';

export const filesUnder = (root, pattern) =>
  readdirSync(root, { recursive: true })
    .map(file => String(file).split('\\').join('/'))
    .filter(file => pattern.test(file))
    .sort();

export const publicModuleFiles = root => filesUnder(root, /\.(ts|js)$/).filter(file => !/(^|\/)x-|\.test\.ts$|\.d\.ts$/.test(file));

export const publicModules = root => publicModuleFiles(root).map(file => file.replace(/\.(ts|js)$/, ''));
