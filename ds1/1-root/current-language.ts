import {
  DEFAULT_LANGUAGE,
  LANGUAGES,
  LANGUAGE_METADATA,
  browserLanguage,
  fallbackLanguages,
  fileLanguage,
  languageOrder,
  languageStorageKey,
  preferredLanguage,
  startLanguage,
  storedLanguage,
  type Language,
} from "./languages";
import { followWordFiles, wordFiles, type WordFiles } from "./word-files";
import { provideWords, wordsReady } from "./words";

export type LanguageRoutingOptions = {
  languages?: readonly string[];
  defaultLanguage?: string;
  prefixDefaultLanguage?: boolean;
};

export type LanguagePath = {
  language: string | null;
  restPath: string;
};

let routing: LanguageRoutingOptions = {};
export function configureLanguageRouting(options: LanguageRoutingOptions): void {
  routing = { ...routing, ...options };
}
export function getLanguageRoutingOptions(): Required<LanguageRoutingOptions> {
  return resolve();
}

function resolve(options?: LanguageRoutingOptions): Required<LanguageRoutingOptions> {
  const merged = { ...routing, ...options };
  return {
    languages: merged.languages?.length ? merged.languages : LANGUAGES,
    defaultLanguage: merged.defaultLanguage || DEFAULT_LANGUAGE,
    prefixDefaultLanguage: merged.prefixDefaultLanguage ?? false,
  };
}
export function languageSlug(language: string): string {
  return String(language ?? "").toLowerCase().replace(/_/g, "-");
}
export function languageFromSlug(
  segment: string,
  languages: readonly string[] = resolve().languages
): string | null {
  const slug = languageSlug(segment);
  if (!slug) {
    return null;
  }
  return languages.find((code) => languageSlug(code) === slug) ?? null;
}
export function isLanguageSlug(segment: string, languages?: readonly string[]): boolean {
  return languageFromSlug(segment, languages) !== null;
}

function splitSuffix(path: string): [string, string] {
  const index = path.search(/[?#]/);
  return index === -1 ? [path, ""] : [path.slice(0, index), path.slice(index)];
}
export function parseLanguagePath(
  pathname: string,
  options?: LanguageRoutingOptions
): LanguagePath {
  const { languages } = resolve(options);
  const [path, suffix] = splitSuffix(pathname || "/");
  const absolute = path.startsWith("/") ? path : `/${path}`;
  const first = absolute.split("/")[1] ?? "";
  const language = languageFromSlug(first, languages);

  if (!language) {
    return { language: null, restPath: `${absolute}${suffix}` };
  }

  const rest = absolute.slice(first.length + 1) || "/";
  return { language, restPath: `${rest}${suffix}` };
}
export function stripLanguagePrefix(path: string, options?: LanguageRoutingOptions): string {
  return parseLanguagePath(path, options).restPath;
}
export function withLanguagePrefix(
  path: string,
  language: string,
  options?: LanguageRoutingOptions
): string {
  const resolved = resolve(options);
  const rest = stripLanguagePrefix(path, options);
  const configured = languageFromSlug(language, resolved.languages);
  const isDefault = languageSlug(language) === languageSlug(resolved.defaultLanguage);

  if (!configured || (isDefault && !resolved.prefixDefaultLanguage)) {
    return rest;
  }

  const [restPath, suffix] = splitSuffix(rest);
  const tail = restPath === "/" ? "" : restPath;
  return `/${languageSlug(configured)}${tail}${suffix}`;
}

export type TranslationTable = { readonly [key: string]: string | undefined };

export type TranslationsFile = { readonly [language: string]: TranslationTable | undefined };

export type TranslationParams = { readonly [name: string]: string | number | boolean };

export const FALLBACK_LANGUAGE = DEFAULT_LANGUAGE;

const PLACEHOLDER = /\{\{\s*([\w.-]+)\s*\}\}|\{([\w.-]+)\}/g;
export function placeholdersIn(text: string): string[] {
  const names: string[] = [];
  for (const match of String(text ?? "").matchAll(PLACEHOLDER)) {
    const name = match[1] ?? match[2];
    if (name && !names.includes(name)) {
      names.push(name);
    }
  }
  return names;
}
export function fillPlaceholders(text: string, params?: TranslationParams): string {
  if (!params) {
    return text;
  }
  return text.replace(PLACEHOLDER, (whole, double: string | undefined, single: string | undefined) => {
    const name = (double ?? single) as string;
    return Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : whole;
  });
}
export function englishText(file: TranslationsFile, key: string): string {
  return file[FALLBACK_LANGUAGE]?.[key] || key;
}

export type ResolvedText = {
  text: string;
  language: string | null;
};
export function resolveText(
  key: string,
  language: string,
  sources: readonly (TranslationsFile | undefined)[],
  params?: TranslationParams
): ResolvedText {
  const order = fallbackLanguages(language);
  if (!order.includes(FALLBACK_LANGUAGE)) {
    order.push(FALLBACK_LANGUAGE);
  }

  for (const code of order) {
    for (const source of sources) {
      const text = source?.[code]?.[key];
      if (text) {
        return { text: fillPlaceholders(text, params), language: code };
      }
    }
  }
  return { text: fillPlaceholders(key, params), language: null };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
export function readLanguageFile(language: string, value: unknown): TranslationsFile | null {
  if (!isPlainObject(value)) {
    return null;
  }
  const wrapped = value[language];
  if (isPlainObject(wrapped)) {
    return value as TranslationsFile;
  }
  const values = Object.values(value);
  if (values.length > 0 && values.every((text) => typeof text === "string")) {
    return { [language]: value as TranslationTable };
  }
  if (values.length > 0 && values.every(isPlainObject)) {
    return value as TranslationsFile;
  }
  return null;
}

export type TranslationsCheck = {
  valid: boolean;
  errors: string[];
  warnings: string[];
};

export type TranslationsCheckOptions = {
  languages?: readonly string[];
};

const ID_KEY = /^[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)+$/;
export function validateTranslations(
  value: unknown,
  options: TranslationsCheckOptions = {}
): TranslationsCheck {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!isPlainObject(value)) {
    return {
      valid: false,
      errors: ["Expected an object keyed by language code."],
      warnings,
    };
  }

  const known = new Set((options.languages ?? LANGUAGES).map((code) => code.toLowerCase()));
  const file = value as Record<string, unknown>;
  const english = isPlainObject(file[FALLBACK_LANGUAGE])
    ? (file[FALLBACK_LANGUAGE] as Record<string, unknown>)
    : {};

  for (const [language, table] of Object.entries(file)) {
    if (!isPlainObject(table)) {
      errors.push(`"${language}" should hold an object of words.`);
      continue;
    }
    if (!known.has(language.toLowerCase())) {
      warnings.push(`"${language}" is not in the language list.`);
    }

    for (const [key, text] of Object.entries(table)) {
      if (text === undefined) {
        continue;
      }
      if (typeof text !== "string") {
        errors.push(`"${language}" → "${key}" should be a string.`);
        continue;
      }
      if (language === FALLBACK_LANGUAGE) {
        continue;
      }

      const source = typeof english[key] === "string" ? (english[key] as string) : undefined;
      if (source === undefined && ID_KEY.test(key)) {
        warnings.push(`"${key}" has no English text, so English readers see the key.`);
      }
      const expected = placeholdersIn(source ?? key).sort().join(", ");
      const found = placeholdersIn(text).sort().join(", ");
      if (expected !== found) {
        warnings.push(
          `"${language}" → "${key}" has placeholders [${found}] where English has [${expected}].`
        );
      }
    }
  }

  return { valid: errors.length === 0, errors, warnings: [...new Set(warnings)] };
}
export function isTranslationsFile(value: unknown): value is TranslationsFile {
  return validateTranslations(value).valid;
}

export type LanguageCode = string;

export type TranslationData = {
  [key: string]: string;
};

export type TranslationMap = Record<string, TranslationData>;

export type I18nOptions = {
  autoLoad?: boolean;
  persist?: boolean;
  languages?: readonly LanguageCode[];
  languageFile?: string | ((language: LanguageCode) => string) | null;
  translationsFile?: string;
  storageKey?: string;
  reportMissingKeys?: boolean | (() => boolean);
  sharedWords?: boolean;
  routing?: LanguageRoutingOptions;
  languageFromAddress?: boolean;
  langTarget?: HTMLElement | false;
};

export type SetLanguageOptions = {
  remember?: boolean;
};

let translationKeys: TranslationMap = {};

export const SUPPORTED_LANGUAGES: readonly Language[] = LANGUAGES;

declare global {
  interface Window {
    DS_ONE_TRANSLATIONS?: Record<string, TranslationData>;
    DS_ONE_TRANSLATIONS_FILE?: string;
    DS_ONE_I18N?: I18nOptions;
    DS_ONE_I18N_DEBUG?: boolean;
  }
}

const DEFAULT_TRANSLATION_FILE = "./translations.json";
const DEBUG_STORAGE_KEY = "ds-one:i18n-debug";

const defaultLanguage: LanguageCode = "en";

let i18nOptions: I18nOptions =
  typeof window !== "undefined" && window.DS_ONE_I18N
    ? { ...window.DS_ONE_I18N }
    : {};

let sharedWords: TranslationsFile | undefined;
const sharedWordLoads = new Map<WordFiles[string], Promise<void>>();
let sharedWordsWanted = false;

function storage(): Storage | undefined {
  try {
    return typeof window !== "undefined"
      ? (window.localStorage ?? undefined)
      : undefined;
  } catch {
    return undefined;
  }
}

function storeLanguage(language: LanguageCode): void {
  if (i18nOptions.persist === false) return;
  try {
    storage()?.setItem(languageStorageKey(i18nOptions), language);
  } catch {
  }
}

function languageFileFor(language: LanguageCode): string | null {
  const pattern = i18nOptions.languageFile;
  if (!pattern) {
    return null;
  }
  const path =
    typeof pattern === "function"
      ? pattern(language)
      : pattern.split("{language}").join(language);
  return normalizeCandidate(path);
}

let loadAttempted = false;

function normalizeCandidate(path: string): string | null {
  if (!path) {
    return null;
  }
  const trimmed = path.trim();
  if (!trimmed) {
    return null;
  }

  if (
    trimmed.startsWith("./") ||
    trimmed.startsWith("../") ||
    trimmed.startsWith("/") ||
    /^https?:\/\//i.test(trimmed)
  ) {
    return trimmed;
  }

  return `./${trimmed}`;
}

function findAttributeCandidate(): string | null {
  if (typeof document === "undefined" || !document.querySelector) {
    return null;
  }

  const scriptWithAttribute = document.querySelector(
    "script[data-ds-one-translations]"
  );
  const scriptCandidate = scriptWithAttribute?.getAttribute(
    "data-ds-one-translations"
  );
  if (scriptCandidate) {
    return scriptCandidate;
  }

  const metaCandidate = document
    .querySelector('meta[name="ds-one:translations"]')
    ?.getAttribute("content");
  if (metaCandidate) {
    return metaCandidate;
  }

  const linkCandidate = document
    .querySelector('link[rel="ds-one-translations"]')
    ?.getAttribute("href");
  if (linkCandidate) {
    return linkCandidate;
  }

  return null;
}

function resolveTableSources(): string[] {
  const candidates: string[] = [];

  const windowCandidate =
    typeof window !== "undefined" ? window.DS_ONE_TRANSLATIONS_FILE : null;
  const attributeCandidate = findAttributeCandidate();

  const windowNormalized = normalizeCandidate(windowCandidate ?? "");
  if (windowNormalized) {
    candidates.push(windowNormalized);
  }

  const attrNormalized = normalizeCandidate(attributeCandidate ?? "");
  if (attrNormalized && !candidates.includes(attrNormalized)) {
    candidates.push(attrNormalized);
  }

  if (candidates.length === 0) {
    candidates.push(
      normalizeCandidate(i18nOptions.translationsFile ?? "") ??
        DEFAULT_TRANSLATION_FILE
    );
  }

  return candidates;
}

function resolveTranslationSources(): string[] {
  const tables = resolveTableSources();
  const startLanguage =
    fileLanguage(currentLanguage.value, i18nOptions.languages) ?? defaultLanguage;
  const own = languageFileFor(startLanguage);
  return own ? [own, ...tables.filter((source) => source !== own)] : tables;
}

function languageOfSource(source: string): LanguageCode | undefined {
  const start = fileLanguage(currentLanguage.value, i18nOptions.languages) ?? defaultLanguage;
  return languageFileFor(start) === source ? start : undefined;
}

function validateTranslationMap(
  candidate: unknown
): candidate is TranslationMap {
  if (!candidate || typeof candidate !== "object") {
    return false;
  }

  return Object.values(candidate).every(
    (entry) => entry && typeof entry === "object"
  );
}

const translationFiles = new Map<string, Promise<TranslationMap | null>>();

function fetchTranslationFile(
  source: string,
  language?: LanguageCode
): Promise<TranslationMap | null> {
  let pending = translationFiles.get(source);
  if (!pending) {
    pending = readTranslationFile(source, language).then((translations) => {
      if (!translations) {
        translationFiles.delete(source);
      }
      return translations;
    });
    translationFiles.set(source, pending);
  }
  return pending;
}

async function readTranslationFile(
  source: string,
  language?: LanguageCode
): Promise<TranslationMap | null> {
  try {
    const response = await fetch(source);

    if (!response.ok) {
      return null;
    }

    const json: unknown = await response.json();
    const translations = language
      ? (readLanguageFile(language, json) ?? json)
      : json;

    if (!validateTranslationMap(translations)) {
      console.warn(
        `[Design system 1] Invalid translation format in ${source}. Expected object with language codes as keys.`
      );
      return null;
    }

    const languages = Object.keys(translations);
    if (languages.length === 0) {
      console.warn(`[Design system 1] No languages found in ${source}`);
      return null;
    }

    return translations;
  } catch {
    return null;
  }
}

function mergeTranslations(translations: TranslationMap): void {
  if (typeof window === "undefined") {
    translationKeys = { ...translationKeys, ...translations };
    return;
  }
  window.DS_ONE_TRANSLATIONS = {
    ...window.DS_ONE_TRANSLATIONS,
    ...translations,
  };
}

async function loadExternalTranslations(): Promise<boolean> {
  if (loadAttempted) {
    return false;
  }
  loadAttempted = true;

  if (typeof window === "undefined") {
    return false;
  }

  if (
    window.DS_ONE_TRANSLATIONS &&
    Object.keys(window.DS_ONE_TRANSLATIONS).length > 0
  ) {
    debugLog(
      `Translations already loaded (${Object.keys(window.DS_ONE_TRANSLATIONS).length} languages), skipping auto-load`
    );
    return true;
  }

  const sources = resolveTranslationSources();

  for (const source of sources) {
    const translations = await fetchTranslationFile(
      source,
      languageOfSource(source)
    );
    if (!translations) {
      continue;
    }

    mergeTranslations(translations);

    const languages = Object.keys(translations);
    debugLog(
      `External translations loaded from ${source}: ${languages.length} language(s) – ${languages.join(", ")}`
    );

    window.dispatchEvent(new CustomEvent("translations-ready"));
    return true;
  }

  debugLog(
    `No external translations found at ${sources[0] ?? DEFAULT_TRANSLATION_FILE}. Using bundled translations.`
  );

  return false;
}

const languageLoads = new Map<string, Promise<void>>();
export function loadLanguage(language: LanguageCode): Promise<void> {
  if (typeof window === "undefined" || !i18nOptions.languageFile) {
    return Promise.resolve();
  }

  const code = fileLanguage(language, i18nOptions.languages) ?? defaultLanguage;
  if (getTranslationData()[code]) {
    return Promise.resolve();
  }

  let pending = languageLoads.get(code);
  if (!pending) {
    pending = (async () => {
      const own = languageFileFor(code);
      let translations = own ? await fetchTranslationFile(own, code) : null;
      for (const source of resolveTableSources()) {
        if (translations) {
          break;
        }
        translations = await fetchTranslationFile(source);
      }
      if (!translations) {
        return;
      }
      mergeTranslations(translations);
      window.dispatchEvent(new CustomEvent("translations-ready"));
    })();
    languageLoads.set(code, pending);
  }
  return pending;
}

function getTranslationData(): TranslationMap {
  if (typeof window !== "undefined" && window.DS_ONE_TRANSLATIONS) {
    return window.DS_ONE_TRANSLATIONS;
  }

  return translationKeys;
}

function sortLanguageCodes(codes: LanguageCode[]): LanguageCode[] {
  return [...codes].sort((a, b) => {
    const priorityA = languageOrder(a);
    const priorityB = languageOrder(b);

    if (priorityA !== priorityB) {
      return priorityA - priorityB;
    }

    return a.localeCompare(b);
  });
}

export function getBrowserLanguage(): LanguageCode {
  return browserLanguage(i18nOptions);
}

function dispatchLanguageChanged(language: LanguageCode): void {
  if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") {
    return;
  }
  window.dispatchEvent(
    new CustomEvent("language-changed", {
      detail: { language },
      bubbles: true,
      composed: true,
    })
  );
}

function addressLanguage(): LanguageCode | null {
  if (!i18nOptions.languageFromAddress || typeof window === "undefined") {
    return null;
  }
  const path = window.location?.pathname;
  return path ? parseLanguagePath(path, routingOptions()).language : null;
}

function langElement(): HTMLElement | null {
  const target = i18nOptions.langTarget;
  if (target === false) {
    return null;
  }
  if (target) {
    return target;
  }
  return typeof document !== "undefined" ? (document.documentElement ?? null) : null;
}

export const currentLanguage = {
  value: addressLanguage() || startLanguage(i18nOptions),
  set: function (lang: LanguageCode, options: SetLanguageOptions = {}) {
    this.value = lang;
    provideWords(words);
    if (options.remember !== false) {
      storeLanguage(lang);
    }
    void loadLanguage(lang);
    if (sharedWordsWanted) {
      void loadSharedWords();
    }
    const element = langElement();
    if (element) {
      element.lang = lang;
    }
    dispatchLanguageChanged(lang);
  },
};
export function configureI18n(next: I18nOptions): void {
  provideWords(words);
  const previousPersist = i18nOptions.persist;
  const previousKey = languageStorageKey(i18nOptions);
  const previousLanguages = i18nOptions.languages;
  const previousAddress = i18nOptions.languageFromAddress;
  const previousRouting = i18nOptions.routing;
  i18nOptions = { ...i18nOptions, ...next };

  applyRouting();

  if (
    i18nOptions.persist !== previousPersist ||
    languageStorageKey(i18nOptions) !== previousKey ||
    i18nOptions.languages !== previousLanguages ||
    i18nOptions.languageFromAddress !== previousAddress ||
    (i18nOptions.languageFromAddress && i18nOptions.routing !== previousRouting)
  ) {
    const stored = storedLanguage(i18nOptions);
    let language: LanguageCode = stored || getBrowserLanguage();
    if (stored && i18nOptions.languages?.length) {
      language = preferredLanguage(stored, i18nOptions.languages) ?? defaultLanguage;
    }
    language = addressLanguage() ?? language;
    if (language !== currentLanguage.value) {
      currentLanguage.value = language;
      dispatchLanguageChanged(language);
    }
  }

  if (next.sharedWords || sharedWordsWanted) {
    void loadSharedWords();
  }

  if (loadAttempted && i18nOptions.languageFile) {
    void loadLanguage(currentLanguage.value);
  }
}

function applyRouting(): void {
  if (!i18nOptions.routing && !i18nOptions.languages) {
    return;
  }
  configureLanguageRouting(routingOptions());
}

function routingOptions(): LanguageRoutingOptions {
  return {
    ...(i18nOptions.languages ? { languages: i18nOptions.languages } : {}),
    ...i18nOptions.routing,
  };
}

const SHARED_WORD_FILES: WordFiles = {
  da: () => import("./translations/da.json"),
  de: () => import("./translations/de.json"),
  en: () => import("./translations/en.json"),
  es: () => import("./translations/es.json"),
  fi: () => import("./translations/fi.json"),
  fr: () => import("./translations/fr.json"),
  is: () => import("./translations/is.json"),
  it: () => import("./translations/it.json"),
  ja: () => import("./translations/ja.json"),
  ko: () => import("./translations/ko.json"),
  nb: () => import("./translations/nb.json"),
  pt: () => import("./translations/pt.json"),
  "pt-BR": () => import("./translations/pt-BR.json"),
  sv: () => import("./translations/sv.json"),
  zh: () => import("./translations/zh.json"),
};

function sharedWordLanguages(language: LanguageCode): string[] {
  const codes = fallbackLanguages(language).filter((code) => code in SHARED_WORD_FILES);
  return codes.includes(FALLBACK_LANGUAGE) ? codes : [...codes, FALLBACK_LANGUAGE];
}

function loadSharedWordFile(load: WordFiles[string]): Promise<void> {
  let pending = sharedWordLoads.get(load);
  if (!pending) {
    pending = load().then(
      (file) => {
        for (const [code, words] of Object.entries(file.default)) {
          sharedWords = { ...sharedWords, [code]: { ...sharedWords?.[code], ...words } };
        }
      },
      (error: unknown) => {
        sharedWordLoads.delete(load);
        throw error;
      }
    );
    sharedWordLoads.set(load, pending);
  }
  return pending;
}
export function loadSharedWords(): Promise<void> {
  sharedWordsWanted = true;
  const codes = sharedWordLanguages(currentLanguage.value);
  const loads = [SHARED_WORD_FILES, ...wordFiles()].flatMap((files) => codes.flatMap((code) => files[code] ?? []));
  const fresh = loads.some((load) => !sharedWordLoads.has(load));
  return Promise.all(loads.map(loadSharedWordFile)).then(() => {
    if (fresh && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("translations-ready"));
    }
  });
}

const startupLoads: Promise<unknown>[] = [];
const STARTUP_WAIT = 1000;
let announcement: Promise<void> | null = null;
let announced = false;
const page: Window | undefined = typeof window !== "undefined" ? window : undefined;

function announceTranslations(): void {
  if (announcement) return;
  const wait = new Promise<void>((resolve) => setTimeout(resolve, STARTUP_WAIT));
  announcement = Promise.race([Promise.allSettled(startupLoads.splice(0)), wait]).then(() => {
    announcement = null;
    announced = true;
    if (!eventful() || !page) return;
    page.dispatchEvent(new CustomEvent("translations-loaded"));
    dispatchLanguageChanged(currentLanguage.value);
  });
}

applyRouting();
if (i18nOptions.sharedWords) {
  startupLoads.push(loadSharedWords());
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  let started: () => void = () => {};
  startupLoads.push(new Promise<void>((resolve) => (started = resolve)));
  const start = () => {
    if (i18nOptions.autoLoad !== false) void loadExternalTranslations().finally(started);
    else started();
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    setTimeout(start, 0);
  }
}

const eventful = () => typeof window !== "undefined" && typeof window.addEventListener === "function" && typeof window.dispatchEvent === "function";
if (eventful()) {
  window.addEventListener("translations-ready", announceTranslations);

  setTimeout(() => {
    if (eventful() && !announced && window === page) announceTranslations();
  }, 100);
}

const REPORTED_MISSING_KEYS = new Set<string>();

function debugLog(message: string): void {
  if (!debugSwitchOn()) {
    return;
  }
  console.info(`[Design system 1] ${message}`);
}

function debugSwitchOn(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  if (window.DS_ONE_I18N_DEBUG === true) {
    return true;
  }
  try {
    return storage()?.getItem(DEBUG_STORAGE_KEY) === "on";
  } catch {
    return false;
  }
}

function missingKeyReportingOn(): boolean {
  const option = i18nOptions.reportMissingKeys;
  try {
    if (typeof option === "function" ? option() : option) {
      return true;
    }
  } catch {
  }

  return debugSwitchOn();
}

function reportMissingKey(key: string, language: LanguageCode): void {
  if (!missingKeyReportingOn()) {
    return;
  }
  const seen = `${language}:${key}`;
  if (REPORTED_MISSING_KEYS.has(seen)) {
    return;
  }
  REPORTED_MISSING_KEYS.add(seen);
  console.warn(
    `[Design system 1 (Internationalization)] No translation found for key "${key}" in "${language}"`
  );
}
export function translate(key: string, params?: TranslationParams): string {
  return textInLanguage(key, currentLanguage.value, params);
}

const words = { translate, language: () => currentLanguage.value };
if (!wordsReady()) provideWords(words);
followWordFiles(() => {
  if (sharedWordsWanted) void loadSharedWords();
});
export function textInLanguage(
  key: string,
  language: LanguageCode,
  params?: TranslationParams
): string {
  const data = getTranslationData();
  const resolved = resolveText(key, language, [data, sharedWords], params);
  if (resolved.language !== null) {
    return resolved.text;
  }

  const codes = fallbackLanguages(language);
  if (
    !codes.includes(defaultLanguage) &&
    !data?.[defaultLanguage] &&
    codes.some((code) => data?.[code])
  ) {
    void loadLanguage(defaultLanguage);
  }

  reportMissingKey(key, codes[codes.length - 1] ?? language);
  return resolved.text;
}
export function hasTranslation(
  key: string,
  language: LanguageCode = currentLanguage.value
): boolean {
  if (!key) {
    return false;
  }

  const codes = fallbackLanguages(language);
  if (!codes.includes(defaultLanguage)) {
    codes.push(defaultLanguage);
  }

  return [getTranslationData(), sharedWords].some((source) =>
    codes.some((code) => {
      const langData = source?.[code];
      return Boolean(
        langData && Object.prototype.hasOwnProperty.call(langData, key)
      );
    })
  );
}
export function getText(key: string, params?: TranslationParams): string {
  return translate(key, params);
}
export function getAvailableLanguages(): Promise<LanguageCode[]> {
  return Promise.resolve(getAvailableLanguagesSync());
}
export function getAvailableLanguagesSync(): LanguageCode[] {
  if (i18nOptions.languages && i18nOptions.languages.length > 0) {
    return sortLanguageCodes([...i18nOptions.languages]);
  }

  const currentData = getTranslationData();

  if (currentData && Object.keys(currentData).length > 0) {
    return sortLanguageCodes(Object.keys(currentData));
  }
  return [defaultLanguage];
}
export function loadTranslations(
  language: LanguageCode,
  translations: TranslationTable
): void;
export function loadTranslations(translations: TranslationsFile): void;
export function loadTranslations(
  languageOrMap: LanguageCode | TranslationsFile,
  translations?: TranslationTable
): void {
  const map: TranslationsFile =
    typeof languageOrMap === "string"
      ? { [languageOrMap]: translations ?? {} }
      : languageOrMap;

  if (!validateTranslationMap(map)) {
    console.warn(
      "[Design system 1] loadTranslations expects words keyed by language code."
    );
    return;
  }

  const data = getTranslationData();
  const merged: TranslationMap = {};
  for (const [code, words] of Object.entries(map)) {
    const defined: TranslationData = {};
    for (const [key, text] of Object.entries(words ?? {})) {
      if (typeof text === "string") {
        defined[key] = text;
      }
    }
    merged[code] = { ...data[code], ...defined };
  }
  mergeTranslations(merged);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("translations-ready"));
  }
}
export function setLanguage(language: LanguageCode, options?: SetLanguageOptions): void {
  currentLanguage.set(language, options);
}
