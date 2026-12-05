/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx, raw } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { styles: ["../../../../ds1/1-root/cocNMJ-styling/one.css","./app-frame.css"], scripts: ["./app-frame.client.ts","./app-frame.client-2.ts"] });

export default async function AppFrame(ctx: Ctx<any>) {
  ctx.use(files);
  return <>{raw('<!DOCTYPE html>')}{" "}<html lang="en" class="light-theme">{" "}<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="robots" content="noindex" /><title>App frame — example</title>{" "}<meta name="description" content="An application in Design system 1's app frame: a bar two squares high over its navigation, its work and an inspector, resizable in whole squares." />{" "}</head>{" "}<body>{" "}<link rel="stylesheet" href="/ds1/base/latest.css" data-ds1-base />{" "}<ds-app name="Docs" home="/examples/app-frame/" resize-key="example-app-frame">{" "}<nav slot="bar" class="crumbs" aria-label="Breadcrumb"><span>Workspace</span><span aria-hidden="true">/</span><span id="crumb" aria-current="page">Spring survey</span></nav>{" "}<div slot="actions"><ds-button secondary>Share</ds-button></div>{" "}<ds-sidebar slot="nav" id="notebooks" label="Notebooks"></ds-sidebar>{" "}<ds-row slot="header" fill><ds-text literal strong id="title">Spring survey</ds-text><ds-button primary>New note</ds-button></ds-row>{" "}<ds-list id="notes"></ds-list>{" "}<ds-list slot="aside" aria-label="Properties" id="properties"></ds-list>{" "}</ds-app>{" "}</body>{" "}</html>{" "}</>;
}
