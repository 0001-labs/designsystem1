/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import apps from '../../../ds1/x-icon/app-catalog.json';

const files = assets(import.meta.url, { scoped: './AppIconTable.scoped.css' });

export default async function AppIconTable(ctx: Ctx<any>) {
  ctx.use(files);
  return ctx.scope(files.cid, <><section id="app-icons" class="not-content" data-ds-not-prose>{" "}<h2>App icons</h2>{" "}<p>Original app logos, in their own colours. Download an SVG for app cards, integrations and app sections.</p>{" "}<ul class="apps">{" "}{apps.map(app => <li><a href={`/icons/apps/${app.key}.svg`} download={`${app.key}.svg`}>{" "}<img src={`/icons/apps/${app.key}.svg`} width="40" height="40" alt="" loading="lazy" />{" "}<span>{app.name}</span>{" "}</a></li>)}{" "}</ul>{" "}<p>20, 40 or 60px, or a custom size. Each logo keeps its proportions and colours in both themes.</p>{" "}</section>{" "}</>);
}
