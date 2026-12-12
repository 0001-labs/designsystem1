import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { appleTokenFiles } from './native-tokens';
import { appleFonts, applePackage } from './native-apple.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const staging = process.argv.includes('--package');
const output = staging ? join(root, JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).publishConfig.directory) : root;
const write = (path: string, content: string | Buffer) => {
  mkdirSync(dirname(join(output, path)), { recursive: true });
  writeFileSync(join(output, path), content);
};

const walk = (dir: string, base = ''): string[] =>
  readdirSync(join(dir, base)).flatMap(name => {
    if (name.startsWith('.') || name === 'Resources' || name === 'Licences') return [];
    const rel = base ? `${base}/${name}` : name;
    return statSync(join(dir, rel)).isDirectory() ? walk(dir, rel) : [rel];
  });
const tree = (rel: string, { only, skip }: { only?: RegExp; skip?: RegExp } = {}) =>
  new Map(walk(join(root, rel)).filter(f => (!only || only.test(f)) && !(skip && skip.test(f))).map(f => [f, readFileSync(join(root, rel, f))]));
const read = (rel: string) => readFileSync(join(root, rel));

rmSync(join(output, 'native/apple/Sources/DS1/Resources'), { recursive: true, force: true });
rmSync(join(output, 'native/apple/Licences'), { recursive: true, force: true });
const resources = applePackage({ read, tree, fonts: staging ? [] : Object.keys(appleFonts), sources: staging });
for (const [path, content] of resources) write(`native/apple/${path}`, content);
const tokens = appleTokenFiles();
for (const [path, content] of Object.entries(tokens)) write(path, content);
console.log(`Swift package: ${Object.keys(tokens).length} generated files, ${resources.size} resources`);
