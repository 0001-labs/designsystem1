import { configureI18n, getBrowserLanguage, loadTranslations, setLanguage } from '../../../ds1/1-root/i18n';
import { followSystemTheme } from '../../../ds1/1-root/coexGN-theming/theme';
import translations from '../data/translations.json';
followSystemTheme();
configureI18n(window.DS_ONE_I18N ?? { persist: false, autoLoad: false });
const applyLanguage = () => setLanguage(getBrowserLanguage());
applyLanguage();
window.addEventListener('languagechange', applyLanguage);
loadTranslations(translations);
