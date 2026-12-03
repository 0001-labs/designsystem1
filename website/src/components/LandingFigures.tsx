/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import { LAYERS } from '../lib/component-directory';
import { CONSTRAINT_CATALOGUE, FOUNDATION_CONSTRAINTS } from '../../../shared/constraint-catalogue';

const files = assets(import.meta.url, { styles: ['../../../ds1/1-root/figures.css'], scripts: ['./LandingFigures.client.ts'] });

export default async function LandingFigures(ctx: Ctx<any>) {
  ctx.use(files);
  const components = LAYERS.flatMap(layer => layer.entries).filter(entry => entry.tag?.startsWith('ds-')).length;
  const rules = CONSTRAINT_CATALOGUE.length + FOUNDATION_CONSTRAINTS.length;
  return <div class="ds-stats not-content" data-ds-not-prose>{" "}<ds-stat literal label="Components" value={components} caption="Ready to use"></ds-stat>{" "}<ds-stat literal label="Pixels" value="20" caption="In every square"></ds-stat>{" "}<ds-stat literal label="Rules" value={rules} caption="Checked in code"></ds-stat>{" "}</div>;
}
