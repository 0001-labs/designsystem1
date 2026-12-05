// @idv1 owns DS cosSYT
import type { TranslationParams } from "./i18n";

const TRANSLATE = Symbol.for("design-system-1.translate");
const LANGUAGE = Symbol.for("design-system-1.language");
const registry = globalThis as unknown as Record<symbol, unknown>;
const TABLE_ELEMENTS = 'script[data-ds-one-translations], meta[name="ds-one:translations"], link[rel="ds-one-translations"]';

let loading: Promise<unknown> | undefined;
let asked = false;

function pageAsksForLanguages(): boolean {
  if (asked) return true;
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  asked = Boolean(window.DS_ONE_I18N || window.DS_ONE_TRANSLATIONS || window.DS_ONE_TRANSLATIONS_FILE || document.querySelector(TABLE_ELEMENTS));
  return asked;
}

export function loadLanguages(): Promise<unknown> {
  return (loading ??= import("./i18n").catch(error => {
    loading = undefined;
    throw error;
  }));
}

export function getText(key: string, params?: TranslationParams): string {
  const translate = registry[TRANSLATE];
  if (typeof translate === "function") return String(translate(key, params));
  if (pageAsksForLanguages()) void loadLanguages();
  return params ? key.replace(/\{\{?(\w+)\}?\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole)) : key;
}

export function languageNow(): string {
  const language = registry[LANGUAGE];
  if (typeof language === "function") return String(language());
  return (typeof document !== "undefined" && document.documentElement.lang) || "en";
}
