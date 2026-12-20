import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync, realpathSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import ts from 'typescript';
import { createRequire } from 'node:module';
import { packageFile, type SourceManifest } from './package-provenance';
import type { ComponentCell } from '../shared/component-adoption';

const sha = (body: Buffer) => createHash('sha256').update(body).digest('hex');
const columns: Record<string, string> = { 'one.css': 'root-styling', 'grid.css': 'root-styling', 'palette.css': 'root-colours', 'fonts.css': 'root-fonts' };
const modules: Record<string, string> = {
  'i18n.ts': 'root-languages', 'theme.ts': 'root-theming',
  'theme-bootstrap.js': 'root-theming', 'device.ts': 'root-device',
  'preferences.ts': 'root-preferences', 'preference-options.ts': 'root-preferences',
};
function moduleImports(file: string, source: string): { address: string; at: number }[] {
  const result: { address: string; at: number }[] = [];
  const syntax = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const walk = (node: ts.Node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      result.push({ address: node.moduleSpecifier.text, at: node.getStart(syntax) });
    }
    ts.forEachChild(node, walk);
  };
  walk(syntax);
  return result;
}

const imports = /(?:\bimport\s*(?:[^;'"\n]*?\bfrom\s*)?|@import\s*(?:url\(\s*)?|\bhref\s*=\s*)["']([^"']+\.css(?:\?[^"']*)?)["']/g;
const cssImports = /@import\s*(?:url\(\s*)?["']([^"']+)["']/g;
const uncomment = (body: string) => body.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, match => match.replace(/[^\n]/g, ' '));
type RecordSource = { commit?: string; dirty?: boolean; files?: Record<string, string> };

export function historicalSource(dsRoot: string, commit: string, path: string): Buffer | undefined {
  let prefix = '';
  try { prefix = execFileSync('git', ['rev-parse', '--show-prefix'], { cwd: dsRoot, encoding: 'utf8' }).trim(); } catch { return; }
  for (const candidate of [...new Set([prefix + path, path, prefix + path.replace(/^ds1\//, 'DS1/'), path.replace(/^ds1\//, 'DS1/')])]) {
    try { return execFileSync('git', ['show', `${commit}:${candidate}`], { cwd: dsRoot, stdio: ['ignore', 'pipe', 'ignore'] }); } catch {}
  }
}

export function rootConnections(root: string, dsRoot: string, manifestPath?: string, direct = false, release?: SourceManifest) {
  const read = (path: string): RecordSource => existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
  const lock = existsSync(join(root, 'sync.lock.json')) ? JSON.parse(readFileSync(join(root, 'sync.lock.json'), 'utf8'))['Design system 1'] as RecordSource | undefined : undefined;
  const manifest = release ?? (manifestPath ? read(join(root, manifestPath)) : undefined) as RecordSource | undefined;
  const cache = new Map<string, { column: string; verified: boolean; issues: string[] }[]>();
  const directClean = direct && !execFileSync('git', ['status', '--porcelain', '--', 'ds1'], { cwd: dsRoot, encoding: 'utf8' }).trim();
  const localPath = (from: string, address: string) => {
    if (direct && address.startsWith('@0001-labs/design-system-1/')) {
      try { const path = realpathSync(createRequire(from).resolve(address.split('?')[0]!)); return path.startsWith(resolve(dsRoot, 'ds1') + '/') ? path : undefined; } catch { return undefined; }
    }
    if (release && address.startsWith('@0001-labs/')) return packageFile(root, address);
    if (!address.startsWith('.') && !address.startsWith('/')) return undefined;
    if (address.startsWith('//')) return undefined;
    const path = address.split('?')[0]!;
    const full = path.startsWith('/') ? resolve(root, 'public', '.' + path) : resolve(dirname(from), path);
    return [full, full + '.ts', full + '.tsx', full + '.js', join(full, 'index.ts')].find(candidate => (candidate.startsWith(resolve(root) + '/') || (direct && candidate.startsWith(resolve(dsRoot, 'ds1') + '/'))) && existsSync(candidate) && statSync(candidate).isFile());
  };
  const visit = (full: string, active = new Set<string>()): { column: string; verified: boolean; issues: string[] }[] => {
    if (active.has(full)) return [];
    if (cache.has(full)) return cache.get(full)!;
    active.add(full);
    const body = readFileSync(full), path = relative(root, full), name = basename(full);
    const manifestFile = manifestPath ? relative(dirname(join(root, manifestPath)), full) : '';
    const source = lock?.files?.[path] ? lock : manifest?.files?.[manifestFile] ? manifest : undefined;
    const key = source === lock ? path : manifestFile;
    const own = direct && full.startsWith(resolve(dsRoot, 'ds1') + '/');
    const recognizable = own || Boolean(source) || /(?:^|\/)(?:ds1|design|design-system-1|1-root)(?:\/|$)/i.test(path);
    const result: { column: string; verified: boolean; issues: string[] }[] = [];
    const column = columns[name] || modules[name];
    if (column && recognizable) {
      const original = !own && !(release && source === manifest) && source?.commit && (historicalSource(dsRoot, source.commit, `ds1/1-root/${name}`) || (modules[name] && historicalSource(dsRoot, source.commit, `ds1/0-face/${name}`)));
      const verified = own ? Boolean(directClean) : release && source === manifest ? sha(body) === release.files[manifestFile] : Boolean(!source?.dirty && original && sha(original) === source?.files?.[key] && sha(body) === source.files[key]);
      result.push({ column, verified, issues: verified ? [] : [`Root source not verified: ${path}`] });
    }
    const dependencies = full.endsWith('.css') ? [...uncomment(body.toString()).matchAll(cssImports)].map(match => ({ address: match[1]! })) : moduleImports(full, body.toString());
    for (const dependency of dependencies) {
      const next = localPath(full, dependency.address);
      if (next) result.push(...visit(next, active));
    }
    active.delete(full);
    cache.set(full, result);
    return result;
  };
  return (file: string, source: string, cells: Record<string, ComponentCell>) => {
    const manifestFile = manifestPath ? relative(dirname(join(root, manifestPath)), join(root, file)) : '';
    if (lock?.files?.[file] || manifest?.files?.[manifestFile]) return;
    const connections: { address: string; at: number }[] = [];
    if (/\.[cm]?[jt]sx?$/.test(file)) {
      connections.push(...moduleImports(file, source));
    } else {
      for (const match of uncomment(source).matchAll(file.endsWith('.css') ? cssImports : imports)) connections.push({ address: match[1]!, at: match.index });
    }
    for (const { address, at } of connections) {
      const full = localPath(resolve(root, file), address);
      if (!full) continue;
      const found = visit(full);
      for (const column of new Set(found.map(item => item.column))) {
        const evidence = found.filter(item => item.column === column), cell = cells[column]!;
        if (!cell) continue;
        const verified = evidence.every(item => item.verified), kind = verified ? 'styled' : 'unverified';
        cell[kind]++;
        cell.sites.push({ file, line: source.slice(0, at).split('\n').length, tag: address, kind });
        cell.issues = [...new Set([...cell.issues, ...evidence.flatMap(item => item.issues)])];
        cell.snapshot = cell.unverified ? 'unverified' : 'verified';
      }
    }
  };
}
