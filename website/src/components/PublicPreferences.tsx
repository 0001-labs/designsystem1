/** @jsxImportSource @0001-labs/docs-kit */
import { defineVars } from '@0001-labs/docs-kit';
import translations from '../data/translations.json';

const preferences = defineVars({ languages: Object.keys(translations) }, `
  window.DS_ONE_I18N = { autoLoad: false, persist: false, languages };
  window.DS_ONE_PREFERENCES = { ...window.DS_ONE_PREFERENCES, themeMode: 'system', themePaper: false };
`);

export default function PublicPreferences() {
  return <script set:html={preferences} />;
}
