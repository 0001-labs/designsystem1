import { readFileSync, writeFileSync } from 'node:fs';

const page = readFileSync(new URL('../packages/app/index.html', import.meta.url), 'utf8');
const html = page.replace(/<div class="preview" data-ds-not-prose>(.*?)<\/div>/gs, (preview, sample) => {
  const code = sample.replaceAll('><ds-', '>\n<ds-').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return preview + `<details class="example-code-source" data-ds-not-prose><summary>Code</summary>
<div class="example-code-block"><button type="button" data-copy-example>Copy HTML</button><pre><code>${code}</code></pre></div></details>`;
});
writeFileSync(new URL('../website/dist/extensions/applike/preview/index.html', import.meta.url), html);
