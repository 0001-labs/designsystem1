import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vite-plus/test';

const repo = fileURLToPath(new URL('..', import.meta.url));
const BANNED = ['notification', 'notifications', 'popup', 'popups', 'snackbar', 'snackbars', 'widget', 'widgets'];
const ROOTS = ['ds1', 'website/src/content', 'website/src/components', 'README.md'];
const TEXT = /\.(ts|tsx|css|md|mdx)$/;

const filesUnder = (path: string): string[] =>
  statSync(path).isDirectory()
    ? readdirSync(path).flatMap((name) => (name === 'node_modules' || name.startsWith('x-') ? [] : filesUnder(join(path, name))))
    : TEXT.test(path) ? [path] : [];

test('DS1 uses the glossary words: message, overlay and component, never their banned synonyms', () => {
  const pattern = new RegExp(`\\b(${BANNED.join('|')})\\b`, 'i');
  const found = ROOTS.flatMap((root) => filesUnder(join(repo, root)))
    .flatMap((file) => readFileSync(file, 'utf8').split('\n').map((line, index) => ({ file, line, index })))
    .filter(({ line }) => pattern.test(line))
    .map(({ file, line, index }) => `${file.slice(repo.length)}:${index + 1}: ${line.trim().slice(0, 120)}`);
  expect(found).toEqual([]);
});

test('the brief keeps its glossary', () => {
  const brief = readFileSync(join(repo, 'AGENTS.md'), 'utf8');
  for (const word of ['message', 'medium', 'overlay', 'design', 'constraints', 'square', 'row', 'sidebar', 'component']) {
    expect(brief).toMatch(new RegExp(`\\| \\*\\*${word}\\*\\* \\|`));
  }
});
