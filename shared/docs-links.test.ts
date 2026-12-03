import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vite-plus/test';
import { isPublicComponent } from '../ds1/1-root/component-visibility';

const repo = fileURLToPath(new URL('..', import.meta.url));
const docs = join(repo, 'website/src/content/docs');
const PAGE = /\.mdx?$/;

const filesUnder = (path: string): string[] =>
  statSync(path).isDirectory() ? readdirSync(path).flatMap((name) => filesUnder(join(path, name))) : PAGE.test(path) ? [path] : [];

const idOf = (file: string) => relative(docs, file).replace(PAGE, '');
const routeOf = (id: string) => `/${id.replace(/(^|\/)index$/, '')}/`.replace(/\/+/g, '/');
const published = (id: string) => id.startsWith('extensions/') || isPublicComponent(id.split('/').at(-1)!);
const copied = [...readFileSync(join(repo, 'scripts/copy-app-docs.mjs'), 'utf8').matchAll(/website\/dist(\/[^'"]*\/)index\.html/g)].map((match) => match[1]);

test('every link between documentation pages leads to a page the site publishes', () => {
  const pages = filesUnder(docs);
  const routes = new Set([...pages.map(idOf).filter(published).map(routeOf), ...copied]);
  const sections = new Set(readdirSync(docs).map((name) => name.replace(PAGE, '')));
  const broken = pages.flatMap((file) =>
    [...readFileSync(file, 'utf8').matchAll(/(?:\]\(|href=["'])(\/[^)"'\s#?]*)/g)]
      .map((match) => match[1])
      .filter((link) => sections.has(link.split('/')[1]))
      .filter((link) => !routes.has(link.endsWith('/') ? link : `${link}/`))
      .map((link) => `${relative(repo, file)} → ${link}`),
  );
  expect(broken).toEqual([]);
});
