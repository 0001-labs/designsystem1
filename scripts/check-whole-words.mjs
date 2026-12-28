import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const BREAKING = /overflow-wrap:[^;}]*\b(?:anywhere|break-word)|word-break:\s*break-(?:all|word)|hyphens:\s*auto/;
const CODE = /\b(?:pre|code|kbd|samp|textarea|address)\b|\.arch-path|\.morrow-code|\.ds-email-type a/;
const ALLOWED = { 'ds1/1-root/constraints/constraint-panel.ts': 'addresses and selectors', 'website/src/lib/pricing-example.ts': 'Japanese phrases' };
const problems = [];
for (const folder of ['ds1', 'packages', 'website/src', 'host/app/src']) {
  for (const entry of readdirSync(root + folder, { recursive: true })) {
    const file = `${folder}/${entry}`;
    if (!/\.(?:css|ts|tsx)$/.test(file) || /node_modules|\/dist\/|\/constraints\/constraints\.ts$/.test(file) || ALLOWED[file]) continue;
    for (const [, selector, body] of readFileSync(root + file, 'utf8').matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
      const breaking = BREAKING.exec(body);
      if (breaking && !CODE.test(selector)) problems.push(`${file}: ${selector.trim().split('\n').at(-1).trim()} { ${breaking[0]} }`);
    }
  }
}
if (problems.length) {
  console.error(`Words stay whole: only code and web addresses may break. Remove the declaration, or give the text room.\n${problems.join('\n')}`);
  process.exit(1);
}
