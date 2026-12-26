/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import { emailExamples } from '../lib/email-examples';

const files = assets(import.meta.url, { styles: ['../styles/example-code.css'], scripts: ["./EmailShowcase.client.ts"], scoped: './EmailShowcase.scoped.css' });

export default async function EmailShowcase(ctx: Ctx<any>) {
  ctx.use(files);
  return ctx.scope(files.cid, <><div class="email-showcase">{" "}<div class="email-controls">{" "}<label>Example <ds-select><select data-example>{emailExamples.map(e => <option value={e.id}>{e.label}</option>)}</select></ds-select></label>{" "}<label>Width <ds-select><select data-width><option value="800">Desktop</option><option value="380">Phone</option></select></ds-select></label>{" "}<label>Paper <ds-select><select data-theme><option value="light">Light</option><option value="dark">Dark</option></select></ds-select></label>{" "}</div>{" "}<div class="email-preview"><iframe title="Email design preview" sandbox="allow-same-origin" srcdoc={emailExamples[0].html} /></div>{" "}<details class="example-code-source"><summary>Plain text</summary><pre data-text>{emailExamples[0].text}</pre></details>{" "}<details class="example-code-source"><summary>Generated HTML</summary><pre data-html>{emailExamples[0].html}</pre></details>{" "}<script type="application/json" data-emails set:html={JSON.stringify(emailExamples).replace(/</g, '\\u003c')} />{" "}</div>{" "}</>);
}
