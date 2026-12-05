import { readdirSync } from 'node:fs';

export const filesUnder = (root, pattern) =>
  readdirSync(root, { recursive: true })
    .map(file => String(file).split('\\').join('/'))
    .filter(file => pattern.test(file))
    .sort();

export const publicModuleFiles = root => filesUnder(root, /\.(ts|js)$/).filter(file => !/(^|\/)x-|\.d\.ts$/.test(file));

export const publicModules = root => publicModuleFiles(root).map(file => file.replace(/\.(ts|js)$/, ''));

export const publicPath = path => path.replace(/(?:^|\/)co[A-Za-z]{4}-[a-z0-9-]+\//g, match => match.startsWith('/') ? '/' : '');

export function compatibilityExports(root) {
  const exports = {};
  for (const path of filesUnder(root, /\.(ts|js|css)$/).filter(path => !path.endsWith('.d.ts'))) {
    const previous = publicPath(path);
    if (previous === path) continue;
    for (const prefix of ['ds1/', ...(path.startsWith('extensions/') ? [''] : [])]) {
      if (path.endsWith('.css')) exports[`./${prefix}${previous}`] = `./ds1/${path}`;
      else {
        const oldModule = previous.replace(/\.(ts|js)$/, '');
        const module = path.replace(/\.(ts|js)$/, '');
        for (const suffix of ['', '.ts', '.js']) exports[`./${prefix}${oldModule}${suffix}`] = { types: `./dist/${module}.d.ts`, default: `./dist/${module}.js` };
      }
    }
    if (/\.(ts|js)$/.test(path)) {
      for (const suffix of ['.js', '.d.ts']) exports[`./dist/${previous.replace(/\.(ts|js)$/, '')}${suffix}`] = `./dist/${path.replace(/\.(ts|js)$/, '')}${suffix}`;
    }
  }
  return exports;
}
