import { configureI18n, getBrowserLanguage, loadTranslations, setLanguage, translate } from '../../../ds1/1-root/i18n';
import translations from '../data/translations.json';

const keys: Record<string, string> = {
  'Built-ins': 'builtIns', Root: 'root', Core: 'core', Unit: 'unit', Page: 'page',
  Introduction: 'introduction', 'Manual Setup': 'manualSetup', Theming: 'theming', 'Mobile Detection': 'mobileDetection',
  Styling: 'styling', Fonts: 'fonts', Button: 'button', Text: 'text', Link: 'link', Icon: 'icon', Tooltip: 'tooltip',
  Navigation: 'navigation', List: 'list', Panel: 'panel', Card: 'card', Layout: 'layout', Grid: 'grid',
};
const labels = Array.from(document.querySelectorAll('#docs-navigation :is(a, summary > span)'), node => {
  const label = node.textContent ?? '';
  return { node, label, key: keys[label] ?? label };
});
function translateSidebar() {
  for (const { node, label, key } of labels) {
    const text = translate(key);
    node.textContent = text === key ? label : text;
  }
}

configureI18n(window.DS_ONE_I18N ?? { persist: false, autoLoad: false });
loadTranslations(translations);
const applyLanguage = () => setLanguage(getBrowserLanguage());
applyLanguage();
translateSidebar();
window.addEventListener('languagechange', applyLanguage);
window.addEventListener('language-changed', translateSidebar);
window.addEventListener('translations-ready', translateSidebar);
