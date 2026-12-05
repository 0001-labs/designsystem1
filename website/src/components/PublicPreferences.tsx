/** @jsxImportSource @0001-labs/docs-kit */
import { defineVars } from '@0001-labs/docs-kit';
import translations from '../data/translations.json';
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
import themeBootstrapSource from '../../../ds1/1-root/coexGN-theming/theme-bootstrap.js?raw';

export default async function PublicPreferences(ctx: { props: { docs?: boolean } }) {
  const themeBootstrap = transformSync(themeBootstrapSource, { minify: true }).code;
  const scalingBootstrap = transformSync(readFileSync(new URL('../../../ds1/1-root/scaling.ts', import.meta.url), 'utf8') + '\napplyScaling({ desktop: "aligned"' + ' }); document.documentElement.setAttribute("data-ds-scaling-managed", ""); document.documentElement.style.setProperty("--ds-sf", "var(--ds-sf, 1)"); document.documentElement.toggleAttribute("data-docs-compact", document.documentElement.clientWidth / (parseFloat(document.documentElement.style.getPropertyValue("--ds-sf")) || 1) <= 768);', { loader: 'ts', format: 'iife', minify: true }).code;
  const languages = [...new Set(['en', ...Object.keys(translations)])];
  return <><script set:html={defineVars({ languages }, "\n  window.DS_ONE_I18N = { autoLoad: false, persist: false, languages };\n  // The docs follow the reader's system and keep the documentation theme's own paper.\n  window.DS_ONE_PREFERENCES = { ...window.DS_ONE_PREFERENCES, themeMode: 'system', themePaper: false };\n")} />{" "}{!ctx.props.docs && <script set:html={themeBootstrap} set:html={""} />}{" "}<script set:html={scalingBootstrap} set:html={""} /></>;
}
