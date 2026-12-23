import { startLanguage } from "./languages";
import { chosenLanguage, loadLanguages } from "./words";

let first: string | undefined;

export function languageNow(): string {
  const chosen = chosenLanguage();
  if (chosen) return chosen;
  const options = typeof window === "undefined" ? undefined : window.DS_ONE_I18N;
  if (options?.languageFromAddress) {
    void loadLanguages();
    if (document.documentElement.lang) return document.documentElement.lang;
  }
  return (first ??= startLanguage(options));
}
