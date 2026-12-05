export const LANGUAGES = [
  "da",
  "de",
  "en",
  "es",
  "fi",
  "fr",
  "is",
  "it",
  "ja",
  "ko",
  "nb",
  "nn",
  "no",
  "pt",
  "pt-BR",
  "sv",
  "zh",
] as const;

export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = "en";

export type LanguageMetadata = {
  code: Language;
  label: string;
  nativeLabel: string;
  aliases: readonly string[];
};

export const LANGUAGE_METADATA: Readonly<Record<Language, LanguageMetadata>> = {
  da: { code: "da", label: "Danish", nativeLabel: "Dansk", aliases: ["da-dk"] },
  de: {
    code: "de",
    label: "German",
    nativeLabel: "Deutsch",
    aliases: ["de-de", "de-at", "de-ch"],
  },
  en: {
    code: "en",
    label: "English",
    nativeLabel: "English",
    aliases: ["en-us", "en-gb", "en-ca", "en-au", "en-nz", "en-ie"],
  },
  es: {
    code: "es",
    label: "Spanish",
    nativeLabel: "Español",
    aliases: ["es-es", "es-mx", "es-ar", "es-cl", "es-co"],
  },
  fi: { code: "fi", label: "Finnish", nativeLabel: "Suomi", aliases: ["fi-fi"] },
  fr: {
    code: "fr",
    label: "French",
    nativeLabel: "Français",
    aliases: ["fr-fr", "fr-ca", "fr-be", "fr-ch"],
  },
  is: { code: "is", label: "Icelandic", nativeLabel: "Íslenska", aliases: ["is-is"] },
  it: { code: "it", label: "Italian", nativeLabel: "Italiano", aliases: ["it-it", "it-ch"] },
  ja: { code: "ja", label: "Japanese", nativeLabel: "日本語", aliases: ["ja-jp"] },
  ko: { code: "ko", label: "Korean", nativeLabel: "한국어", aliases: ["ko-kr"] },
  nb: {
    code: "nb",
    label: "Norwegian Bokmål",
    nativeLabel: "Norsk bokmål",
    aliases: ["nb-no"],
  },
  nn: {
    code: "nn",
    label: "Norwegian Nynorsk",
    nativeLabel: "Norsk nynorsk",
    aliases: ["nn-no"],
  },
  no: { code: "no", label: "Norwegian", nativeLabel: "Norsk", aliases: ["no-no"] },
  pt: { code: "pt", label: "Portuguese", nativeLabel: "Português", aliases: ["pt-pt"] },
  "pt-BR": {
    code: "pt-BR",
    label: "Brazilian Portuguese",
    nativeLabel: "Português (Brasil)",
    aliases: ["pt-br"],
  },
  sv: { code: "sv", label: "Swedish", nativeLabel: "Svenska", aliases: ["sv-se", "sv-fi"] },
  zh: {
    code: "zh",
    label: "Chinese",
    nativeLabel: "中文",
    aliases: ["zh-cn", "zh-tw", "zh-hk", "zh-sg", "zh-hans", "zh-hant"],
  },
};

const RELATED_LANGUAGES: Readonly<Partial<Record<Language, readonly Language[]>>> = {
  nb: ["no", "nn"],
  no: ["nb", "nn"],
  nn: ["nb", "no"],
  pt: ["pt-BR"],
  "pt-BR": ["pt"],
};

const ALIASES = new Map<string, Language>();
for (const code of LANGUAGES) {
  ALIASES.set(code.toLowerCase(), code);
  for (const alias of LANGUAGE_METADATA[code].aliases) {
    ALIASES.set(alias, code);
  }
}

const ORDER = new Map<string, number>(LANGUAGES.map((code, index) => [code, index]));

// @idv1 part DS cosSYT
export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && ORDER.has(value);
}

function primarySubtag(tag: string): string {
  return tag.split("-")[0] ?? "";
}

function within(language: Language, allowed: ReadonlySet<Language>): Language | null {
  if (allowed.has(language)) {
    return language;
  }
  return RELATED_LANGUAGES[language]?.find((related) => allowed.has(related)) ?? null;
}

// @idv1 part DS cosSYT
export function normalizeLanguage(
  input: string | null | undefined,
  fallback?: Language,
  languages?: readonly Language[]
): Language;
// @idv1 part DS cosSYT
export function normalizeLanguage(
  input: string | null | undefined,
  fallback: null,
  languages?: readonly Language[]
): Language | null;
// @idv1 part DS cosSYT
export function normalizeLanguage(
  input: string | null | undefined,
  fallback: Language | null = DEFAULT_LANGUAGE,
  languages: readonly Language[] = LANGUAGES
): Language | null {
  const allowed = new Set(languages);
  const tokens = String(input ?? "")
    .split(",")
    .map((token) => token.split(";")[0]?.trim().toLowerCase().replace(/_/g, "-") ?? "")
    .filter(Boolean);

  for (const token of tokens) {
    const exact = ALIASES.get(token);
    const match = exact ? within(exact, allowed) : null;
    if (match) {
      return match;
    }
    const base = ALIASES.get(primarySubtag(token));
    const baseMatch = base ? within(base, allowed) : null;
    if (baseMatch) {
      return baseMatch;
    }
  }

  return fallback;
}

// @idv1 part DS cosSYT
export function pickLanguages(subset: Iterable<string>): Language[] {
  const wanted = new Set<Language>();
  for (const code of subset) {
    const member = ALIASES.get(String(code).toLowerCase().replace(/_/g, "-"));
    if (member && member.toLowerCase() === String(code).toLowerCase().replace(/_/g, "-")) {
      wanted.add(member);
    }
  }
  return LANGUAGES.filter((code) => wanted.has(code));
}

// @idv1 part DS cosSYT
export function languageOrder(code: string): number {
  const normalized = String(code ?? "").toLowerCase().replace(/_/g, "-");
  const member = ALIASES.get(normalized) ?? ALIASES.get(primarySubtag(normalized));
  return member ? (ORDER.get(member) ?? LANGUAGES.length) : LANGUAGES.length;
}

// @idv1 part DS cosSYT
export function fallbackLanguages(language: string): string[] {
  const codes: string[] = [];
  const add = (code: string | undefined) => {
    if (code && !codes.includes(code)) {
      codes.push(code);
    }
  };

  add(language);
  const normalized = String(language ?? "").toLowerCase().replace(/_/g, "-");
  const member = ALIASES.get(normalized);
  add(member);
  add(primarySubtag(normalized));
  const related = member ?? ALIASES.get(primarySubtag(normalized));
  for (const code of related ? (RELATED_LANGUAGES[related] ?? []) : []) {
    add(code);
  }
  return codes;
}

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

// @idv1 part DS cosSYT
export function configureLanguageRouting(options: LanguageRoutingOptions): void {
  routing = { ...routing, ...options };
}

// @idv1 part DS cosSYT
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

// @idv1 part DS cosSYT
export function languageSlug(language: string): string {
  return String(language ?? "").toLowerCase().replace(/_/g, "-");
}

// @idv1 part DS cosSYT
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

// @idv1 part DS cosSYT
export function isLanguageSlug(segment: string, languages?: readonly string[]): boolean {
  return languageFromSlug(segment, languages) !== null;
}

function splitSuffix(path: string): [string, string] {
  const index = path.search(/[?#]/);
  return index === -1 ? [path, ""] : [path.slice(0, index), path.slice(index)];
}

// @idv1 part DS cosSYT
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

// @idv1 part DS cosSYT
export function stripLanguagePrefix(path: string, options?: LanguageRoutingOptions): string {
  return parseLanguagePath(path, options).restPath;
}

// @idv1 part DS cosSYT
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

// @idv1 part DS cosSYT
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

// @idv1 part DS cosSYT
export function fillPlaceholders(text: string, params?: TranslationParams): string {
  if (!params) {
    return text;
  }
  return text.replace(PLACEHOLDER, (whole, double: string | undefined, single: string | undefined) => {
    const name = (double ?? single) as string;
    return Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : whole;
  });
}

// @idv1 part DS cosSYT
export function englishText(file: TranslationsFile, key: string): string {
  return file[FALLBACK_LANGUAGE]?.[key] || key;
}

export type ResolvedText = {
  text: string;
  language: string | null;
};

// @idv1 part DS cosSYT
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

// @idv1 part DS cosSYT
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

// @idv1 part DS cosSYT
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

// @idv1 part DS cosSYT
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

const DISPLAY_NAME_CACHE = new Map<string, Intl.DisplayNames>();
let displayNameFallbackWarningShown = false;

declare global {
  interface Window {
    DS_ONE_TRANSLATIONS?: Record<string, TranslationData>;
    DS_ONE_TRANSLATIONS_FILE?: string;
    DS_ONE_I18N?: I18nOptions;
    DS_ONE_I18N_DEBUG?: boolean;
  }
}

const DEFAULT_TRANSLATION_FILE = "./translations.json";
const DEFAULT_STORAGE_KEY = "language";
const DEBUG_STORAGE_KEY = "ds-one:i18n-debug";

const defaultLanguage: LanguageCode = "en";

let i18nOptions: I18nOptions =
  typeof window !== "undefined" && window.DS_ONE_I18N
    ? { ...window.DS_ONE_I18N }
    : {};

let sharedWords: TranslationsFile | undefined;
const sharedWordLoads = new Map<string, Promise<void>>();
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

function storageKey(): string {
  return i18nOptions.storageKey || DEFAULT_STORAGE_KEY;
}

function readStoredLanguage(): LanguageCode | null {
  if (i18nOptions.persist === false) return null;
  try {
    return (storage()?.getItem(storageKey()) as LanguageCode | null) || null;
  } catch {
    return null;
  }
}

function storeLanguage(language: LanguageCode): void {
  if (i18nOptions.persist === false) return;
  try {
    storage()?.setItem(storageKey(), language);
  } catch {
  }
}

function extractPrimarySubtag(code: LanguageCode): string {
  if (!code) {
    return "";
  }
  return code.toLowerCase().split(/[-_]/)[0] ?? "";
}

function fileLanguage(language: LanguageCode): LanguageCode | null {
  const configured = i18nOptions.languages;
  if (!configured || configured.length === 0) {
    return extractPrimarySubtag(language) || null;
  }

  const normalized = (language || "").toLowerCase().replace("_", "-");
  const exact = configured.find((code) => code.toLowerCase() === normalized);
  if (exact) {
    return exact;
  }

  const primary = extractPrimarySubtag(language);
  return configured.find((code) => code.toLowerCase() === primary) ?? null;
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
    fileLanguage(currentLanguage.value) ?? defaultLanguage;
  const own = languageFileFor(startLanguage);
  return own ? [own, ...tables.filter((source) => source !== own)] : tables;
}

function languageOfSource(source: string): LanguageCode | undefined {
  const start = fileLanguage(currentLanguage.value) ?? defaultLanguage;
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

// @idv1 part DS cosSYT
export function loadLanguage(language: LanguageCode): Promise<void> {
  if (typeof window === "undefined" || !i18nOptions.languageFile) {
    return Promise.resolve();
  }

  const code = fileLanguage(language) ?? defaultLanguage;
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

function getDisplayNameForLocale(
  locale: string,
  code: LanguageCode
): string | undefined {
  const normalizedLocale = locale?.replace("_", "-");
  if (!normalizedLocale) {
    return undefined;
  }

  try {
    let displayNames = DISPLAY_NAME_CACHE.get(normalizedLocale);

    if (!displayNames) {
      displayNames = new Intl.DisplayNames([normalizedLocale], {
        type: "language",
      });
      DISPLAY_NAME_CACHE.set(normalizedLocale, displayNames);
    }

    const cleanedCode = code.replace("_", "-");

    const fullMatch = displayNames.of(cleanedCode);
    if (fullMatch && fullMatch !== cleanedCode) {
      return fullMatch;
    }

    const baseMatch = displayNames.of(extractPrimarySubtag(cleanedCode));
    if (baseMatch) {
      return baseMatch;
    }
  } catch {
    if (!displayNameFallbackWarningShown) {
      console.info(
        "[Design system 1] Intl.DisplayNames is not available, using fallback language names."
      );
      displayNameFallbackWarningShown = true;
    }
  }

  return undefined;
}

function getFallbackDisplayName(code: LanguageCode): string | undefined {
  const language = normalizeLanguage(code, null);
  return language ? LANGUAGE_METADATA[language].label : undefined;
}

// @idv1 part DS cosSYT
export function getLanguageDisplayName(
  code: LanguageCode,
  options: { locale?: string } = {}
): string {
  if (!code) {
    return "";
  }

  const localesToTry: string[] = [];

  if (options.locale) {
    localesToTry.push(options.locale);
  }

  if (typeof navigator !== "undefined") {
    if (Array.isArray(navigator.languages)) {
      localesToTry.push(...navigator.languages);
    }
    if (navigator.language) {
      localesToTry.push(navigator.language);
    }
  }

  localesToTry.push(defaultLanguage);
  localesToTry.push("en");

  const tried = new Set<string>();

  for (const locale of localesToTry) {
    if (!locale || tried.has(locale)) {
      continue;
    }
    tried.add(locale);

    const displayName = getDisplayNameForLocale(locale, code);
    if (displayName) {
      return displayName;
    }
  }

  const fallback = getFallbackDisplayName(code);
  if (fallback) {
    return fallback;
  }

  const primary = extractPrimarySubtag(code);
  return primary ? primary.toUpperCase() : code;
}

function configuredLanguages(): readonly LanguageCode[] | null {
  return i18nOptions.languages?.length ? i18nOptions.languages : null;
}

function resolvePreferredLanguage(languageTag: string): LanguageCode | null {
  if (!languageTag) {
    return null;
  }

  const configured = configuredLanguages();
  const members = configured
    ? configured.filter(isLanguage)
    : (LANGUAGES as readonly Language[]);

  const match = members.length
    ? normalizeLanguage(languageTag, null, members)
    : null;
  if (match) {
    return match;
  }

  return configured ? fileLanguage(languageTag) : null;
}

// @idv1 part DS cosSYT
export function getBrowserLanguage(): LanguageCode {
  if (typeof navigator === "undefined" || !navigator) {
    return defaultLanguage;
  }

  const candidates = [
    navigator.language,
    ...(Array.isArray(navigator.languages) ? navigator.languages : []),
  ].filter((tag): tag is string => Boolean(tag));

  for (const candidate of candidates) {
    const resolved = resolvePreferredLanguage(candidate);
    if (resolved) {
      return resolved;
    }
  }

  if (!configuredLanguages() && candidates[0]) {
    return candidates[0];
  }
  return defaultLanguage;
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
  value: addressLanguage() || readStoredLanguage() || getBrowserLanguage(),
  set: function (lang: LanguageCode, options: SetLanguageOptions = {}) {
    this.value = lang;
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

// @idv1 part DS cosSYT
export function configureI18n(next: I18nOptions): void {
  const previousPersist = i18nOptions.persist;
  const previousKey = storageKey();
  const previousLanguages = i18nOptions.languages;
  const previousAddress = i18nOptions.languageFromAddress;
  const previousRouting = i18nOptions.routing;
  i18nOptions = { ...i18nOptions, ...next };

  applyRouting();

  if (
    i18nOptions.persist !== previousPersist ||
    storageKey() !== previousKey ||
    i18nOptions.languages !== previousLanguages ||
    i18nOptions.languageFromAddress !== previousAddress ||
    (i18nOptions.languageFromAddress && i18nOptions.routing !== previousRouting)
  ) {
    const stored = readStoredLanguage();
    let language: LanguageCode = stored || getBrowserLanguage();
    if (stored && configuredLanguages()) {
      language = resolvePreferredLanguage(stored) ?? defaultLanguage;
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

const SHARED_WORD_FILES: Readonly<Record<string, () => Promise<{ default: TranslationsFile }>>> = {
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

function loadSharedWordFile(code: string): Promise<void> {
  let pending = sharedWordLoads.get(code);
  if (!pending) {
    pending = SHARED_WORD_FILES[code]!().then(
      (file) => {
        sharedWords = { ...sharedWords, ...file.default };
      },
      (error: unknown) => {
        sharedWordLoads.delete(code);
        throw error;
      }
    );
    sharedWordLoads.set(code, pending);
  }
  return pending;
}

// @idv1 part DS cosSYT
export function loadSharedWords(): Promise<void> {
  sharedWordsWanted = true;
  const codes = sharedWordLanguages(currentLanguage.value);
  const fresh = codes.some((code) => !sharedWordLoads.has(code));
  return Promise.all(codes.map(loadSharedWordFile)).then(() => {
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

// @idv1 part DS cosSYT
export function translate(key: string, params?: TranslationParams): string {
  return textInLanguage(key, currentLanguage.value, params);
}

(globalThis as unknown as Record<symbol, unknown>)[Symbol.for("design-system-1.translate")] = translate;
(globalThis as unknown as Record<symbol, unknown>)[Symbol.for("design-system-1.language")] = () => currentLanguage.value;

// @idv1 part DS cosSYT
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

// @idv1 part DS cosSYT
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

// @idv1 part DS cosSYT
export function getText(key: string, params?: TranslationParams): string {
  return translate(key, params);
}

// @idv1 part DS cosSYT
export function getAvailableLanguages(): Promise<LanguageCode[]> {
  return Promise.resolve(getAvailableLanguagesSync());
}

// @idv1 part DS cosSYT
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

// @idv1 part DS cosSYT
export function loadTranslations(
  language: LanguageCode,
  translations: TranslationTable
): void;
// @idv1 part DS cosSYT
export function loadTranslations(translations: TranslationsFile): void;
// @idv1 part DS cosSYT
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

// @idv1 part DS cosSYT
export function setLanguage(language: LanguageCode, options?: SetLanguageOptions): void {
  currentLanguage.set(language, options);
}

export const LOCALE_TAGS: Readonly<Record<Language, string>> = {
  da: "da-DK",
  de: "de-DE",
  en: "en-US",
  es: "es-ES",
  fi: "fi-FI",
  fr: "fr-FR",
  is: "is-IS",
  it: "it-IT",
  ja: "ja-JP",
  ko: "ko-KR",
  nb: "nb-NO",
  nn: "nn-NO",
  no: "no-NO",
  pt: "pt-PT",
  "pt-BR": "pt-BR",
  sv: "sv-SE",
  zh: "zh-CN",
};

export type FormatSettings = {
  locales?: Partial<Record<string, string>>;
  timeZone?: string;
};

let settings: FormatSettings = {};

const resolvedTags = new Map<string, string>();

// @idv1 part DS cosSYT
export function configureFormat(next: FormatSettings): void {
  settings = {
    ...settings,
    ...next,
    locales: { ...settings.locales, ...next.locales },
  };
  resolvedTags.clear();
}

function canonical(tag: string): string | null {
  try {
    return Intl.getCanonicalLocales(tag)[0] ?? null;
  } catch {
    return null;
  }
}

function regional(language: Language): string {
  const own = settings.locales?.[language];
  return (own && canonical(own)) || LOCALE_TAGS[language];
}

// @idv1 part DS cosSYT
export function localeTag(language?: string | null): string {
  const tag = String(language || currentLanguage.value || "")
    .trim()
    .replace(/_/g, "-");
  let resolved = resolvedTags.get(tag);
  if (!resolved) {
    resolved = resolveTag(tag);
    if (resolvedTags.size >= MAX_FORMATTERS) {
      resolvedTags.clear();
    }
    resolvedTags.set(tag, resolved);
  }
  return resolved;
}

function resolveTag(tag: string): string {
  if (!tag) {
    return regional(DEFAULT_LANGUAGE);
  }

  const lower = tag.toLowerCase();
  const member = LANGUAGES.find((code) => code.toLowerCase() === lower);
  if (member) {
    return regional(member);
  }

  const written = canonical(tag);
  if (written && supported(written)) {
    return written;
  }

  const known = normalizeLanguage(tag, null);
  return regional(known ?? DEFAULT_LANGUAGE);
}

function supported(tag: string): boolean {
  try {
    return Intl.NumberFormat.supportedLocalesOf([tag]).length > 0;
  } catch {
    return false;
  }
}

type WithLanguage = {
  language?: string;
};

const MAX_FORMATTERS = 256;
const formatters = new Map<string, unknown>();

function optionsKey(options: object): string {
  const entries = Object.entries(options).filter(
    ([, value]) => value !== undefined
  );
  entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return JSON.stringify(entries);
}

function kept<T>(
  kind: string,
  locale: string,
  options: object,
  make: () => T
): T {
  const key = `${kind}|${locale}|${optionsKey(options)}`;
  if (formatters.has(key)) {
    return formatters.get(key) as T;
  }
  if (formatters.size >= MAX_FORMATTERS) {
    const oldest = formatters.keys().next();
    if (!oldest.done) {
      formatters.delete(oldest.value);
    }
  }
  const formatter = make();
  formatters.set(key, formatter);
  return formatter;
}

function split<T extends WithLanguage>(
  options: T
): [string, Omit<T, "language">] {
  const { language, ...rest } = options;
  return [localeTag(language), rest];
}

// @idv1 part DS cosSYT
export function dateFormatter(
  options: Intl.DateTimeFormatOptions & WithLanguage = {}
): Intl.DateTimeFormat {
  const [locale, rest] = split(options);
  const resolved: Intl.DateTimeFormatOptions = {
    ...rest,
    timeZone: rest.timeZone ?? settings.timeZone,
  };
  return kept("date", locale, resolved, () => new Intl.DateTimeFormat(locale, resolved));
}

// @idv1 part DS cosSYT
export function numberFormatter(
  options: Intl.NumberFormatOptions & WithLanguage = {}
): Intl.NumberFormat {
  const [locale, rest] = split(options);
  return kept("number", locale, rest, () => new Intl.NumberFormat(locale, rest));
}

// @idv1 part DS cosSYT
export function relativeTimeFormatter(
  options: Intl.RelativeTimeFormatOptions & WithLanguage = {}
): Intl.RelativeTimeFormat {
  const [locale, rest] = split(options);
  return kept(
    "relative",
    locale,
    rest,
    () => new Intl.RelativeTimeFormat(locale, rest)
  );
}

export type ListType = "conjunction" | "disjunction" | "unit";
export type ListStyle = "long" | "short" | "narrow";

export type ListFormatter = {
  format(items: Iterable<string>): string;
};

type ListFormatConstructor = new (
  locale: string,
  options: { type?: ListType; style?: ListStyle }
) => ListFormatter;

// @idv1 part DS cosSYT
export function listFormatter(
  options: { type?: ListType; style?: ListStyle } & WithLanguage = {}
): ListFormatter {
  const [locale, rest] = split(options);
  return kept("list", locale, rest, () => {
    const ListFormat = (Intl as unknown as { ListFormat?: ListFormatConstructor })
      .ListFormat;
    return ListFormat
      ? new ListFormat(locale, rest)
      : { format: (items: Iterable<string>) => [...items].join(", ") };
  });
}

export type DateInput = Date | number | string;

export type DateLength = "short" | "medium" | "long";

export type DateOptions = WithLanguage & {
  length?: DateLength;
  timeZone?: string;
};

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

function readDate(value: DateInput): { time: number; day: boolean } {
  if (typeof value === "string") {
    const day = DATE_ONLY.exec(value.trim());
    if (day) {
      return {
        time: Date.UTC(Number(day[1]), Number(day[2]) - 1, Number(day[3])),
        day: true,
      };
    }
    return { time: Date.parse(value), day: false };
  }
  return {
    time: value instanceof Date ? value.getTime() : Number(value),
    day: false,
  };
}

function dateArguments(
  options: DateOptions | DateLength | undefined,
  fallback: DateLength
): DateOptions & { length: DateLength } {
  if (typeof options === "string") {
    return { length: options };
  }
  return { ...options, length: options?.length ?? fallback };
}

function formatMoment(
  value: DateInput,
  parts: Intl.DateTimeFormatOptions,
  { language, timeZone }: DateOptions
): string {
  const { time, day } = readDate(value);
  if (!Number.isFinite(time)) {
    return "";
  }
  const zone = day ? "UTC" : timeZone;
  return dateFormatter({ ...parts, timeZone: zone, language }).format(time);
}

// @idv1 part DS conhMZ
export function formatDate(
  value: DateInput,
  options?: DateOptions | DateLength
): string {
  const { length, ...rest } = dateArguments(options, "medium");
  return formatMoment(value, { dateStyle: length }, rest);
}

// @idv1 part DS conhMZ
export function formatTime(
  value: DateInput,
  options?: DateOptions | DateLength
): string {
  const { length, ...rest } = dateArguments(options, "short");
  return formatMoment(value, { timeStyle: length }, rest);
}

// @idv1 part DS conhMZ
export function formatDateTime(
  value: DateInput,
  options?: DateOptions | DateLength
): string {
  const { length, ...rest } = dateArguments(options, "medium");
  return formatMoment(value, { dateStyle: length, timeStyle: "short" }, rest);
}

const MONTH: Record<DateLength, "numeric" | "short" | "long"> = {
  short: "numeric",
  medium: "short",
  long: "long",
};

// @idv1 part DS conhMZ
export function formatMonthYear(
  value: DateInput,
  options?: DateOptions | DateLength
): string {
  const { length, ...rest } = dateArguments(options, "long");
  return formatMoment(value, { year: "numeric", month: MONTH[length] }, rest);
}

// @idv1 part DS conhMZ
export function formatMonthDay(
  value: DateInput,
  options?: DateOptions | DateLength
): string {
  const { length, ...rest } = dateArguments(options, "medium");
  return formatMoment(value, { month: MONTH[length], day: "numeric" }, rest);
}

// @idv1 part DS conhMZ
export function formatMonthDayTime(
  value: DateInput,
  options?: DateOptions | DateLength
): string {
  const { length, ...rest } = dateArguments(options, "medium");
  return formatMoment(
    value,
    { month: MONTH[length], day: "numeric", hour: "numeric", minute: "2-digit" },
    rest
  );
}

export type RelativeUnit =
  | "second"
  | "minute"
  | "hour"
  | "day"
  | "week"
  | "month"
  | "quarter"
  | "year";

export type RelativeTimeOptions = WithLanguage & {
  now?: DateInput;
  unit?: RelativeUnit;
  numeric?: "auto" | "always";
  style?: "long" | "short" | "narrow";
  timeZone?: string;
};

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTH_DAYS = 30.436875;
const YEAR_DAYS = 365.2425;

const UNIT_LENGTH: Record<RelativeUnit, number> = {
  second: SECOND,
  minute: MINUTE,
  hour: HOUR,
  day: DAY,
  week: 7 * DAY,
  month: MONTH_DAYS * DAY,
  quarter: 3 * MONTH_DAYS * DAY,
  year: YEAR_DAYS * DAY,
};

function dayNumber(time: number, timeZone: string | undefined): number {
  if (!timeZone) {
    const date = new Date(time);
    return Math.round(
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY
    );
  }
  const parts = kept(
    "calendar",
    "en-US",
    { timeZone },
    () =>
      new Intl.DateTimeFormat("en-US-u-ca-gregory-nu-latn", {
        timeZone,
        year: "numeric",
        month: "numeric",
        day: "numeric",
      })
  ).formatToParts(time);
  const part = (type: string) =>
    Number(parts.find((entry) => entry.type === type)?.value);
  return Math.round(Date.UTC(part("year"), part("month") - 1, part("day")) / DAY);
}

// @idv1 part DS cosSYT
export function relativeTimeUnit(
  value: DateInput,
  now: DateInput = Date.now(),
  timeZone: string | undefined = settings.timeZone
): [number, RelativeUnit] {
  const { time: at, day } = readDate(value);
  const from = readDate(now).time;
  const elapsed = at - from;
  const size = Math.abs(elapsed);
  const sign = elapsed < 0 ? -1 : 1;

  if (day) {
    const days = Math.round(at / DAY) - dayNumber(from, timeZone);
    return days === 0 ? [0, "day"] : inDays(days);
  }
  if (size < 45 * SECOND) {
    return [elapsed < 0 ? -0 : 0, "second"];
  }
  if (size < 45 * MINUTE) {
    return [sign * Math.max(1, Math.round(size / MINUTE)), "minute"];
  }
  const days = dayNumber(at, timeZone) - dayNumber(from, timeZone);
  if (size < 22 * HOUR || days === 0) {
    return [sign * Math.max(1, Math.round(size / HOUR)), "hour"];
  }
  return inDays(days);
}

function inDays(days: number): [number, RelativeUnit] {
  const whole = Math.abs(days);
  const sign = days < 0 ? -1 : 1;
  if (whole < 7) {
    return [days, "day"];
  }
  if (whole < 26) {
    return [sign * Math.round(whole / 7), "week"];
  }
  if (whole < 335) {
    return [sign * Math.max(1, Math.round(whole / MONTH_DAYS)), "month"];
  }
  return [sign * Math.max(1, Math.round(whole / YEAR_DAYS)), "year"];
}

// @idv1 part DS conhMZ
export function formatRelativeTime(
  value: DateInput,
  options: RelativeTimeOptions = {}
): string {
  const { now = Date.now(), unit, numeric = "auto", style = "long", language } =
    options;
  const timeZone = options.timeZone ?? settings.timeZone;
  const at = readDate(value).time;
  const from = readDate(now).time;
  if (!Number.isFinite(at) || !Number.isFinite(from)) {
    return "";
  }
  const [count, chosen] = unit
    ? [Math.round((at - from) / UNIT_LENGTH[unit]), unit]
    : relativeTimeUnit(value, from, timeZone);
  return relativeTimeFormatter({ numeric, style, language }).format(count, chosen);
}

export type NumberOptions = WithLanguage & Intl.NumberFormatOptions;

// @idv1 part DS conhMZ
export function formatNumber(value: number | bigint, options: NumberOptions = {}): string {
  return numberFormatter(options).format(value);
}

// @idv1 part DS conhMZ
export function formatCompact(value: number | bigint, options: NumberOptions = {}): string {
  return numberFormatter({
    notation: "compact",
    maximumFractionDigits: 1,
    ...options,
  }).format(value);
}

// @idv1 part DS conhMZ
export function formatPercent(value: number, options: NumberOptions = {}): string {
  return numberFormatter({ style: "percent", ...options }).format(value);
}

export type CurrencyDisplay = "symbol" | "narrowSymbol" | "code" | "name";

export type MoneyOptions = WithLanguage &
  Omit<Intl.NumberFormatOptions, "style" | "currency" | "currencyDisplay"> & {
    minor?: boolean;
    display?: CurrencyDisplay;
    whole?: boolean;
  };

function currencyCode(currency: string): string {
  return String(currency ?? "").trim().toUpperCase();
}

// @idv1 part DS cosSYT
export function currencyDigits(currency: string): number {
  const code = currencyCode(currency);
  try {
    return kept(
      "digits",
      "en",
      { currency: code },
      () => new Intl.NumberFormat("en", { style: "currency", currency: code })
    ).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    return 2;
  }
}

// @idv1 part DS cosSYT
export function fromMinorUnits(amount: number, currency: string): number {
  return amount / 10 ** currencyDigits(currency);
}

// @idv1 part DS cosSYT
export function toMinorUnits(amount: number, currency: string): number {
  return Math.round(amount * 10 ** currencyDigits(currency));
}

function moneyFormatter(
  currency: string,
  options: MoneyOptions
): { format: Intl.NumberFormat | null; value: (amount: number) => number; code: string; digits: number } {
  const { minor, display = "symbol", whole, language, ...rest } = options;
  const code = currencyCode(currency);
  const digits = currencyDigits(code);
  const value = (amount: number) => (minor ? amount / 10 ** digits : amount);
  try {
    const format = numberFormatter({
      ...rest,
      ...(whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
      style: "currency",
      currency: code,
      currencyDisplay: display,
      language,
    });
    return { format, value, code, digits };
  } catch {
    return { format: null, value, code, digits };
  }
}

// @idv1 part DS conhMZ
export function formatMoney(
  amount: number,
  currency: string,
  options: MoneyOptions = {}
): string {
  const { format, value, code, digits } = moneyFormatter(currency, options);
  if (format) {
    return format.format(value(amount));
  }
  const places = options.whole ? 0 : digits;
  return `${formatNumber(value(amount), {
    minimumFractionDigits: places,
    maximumFractionDigits: places,
    language: options.language,
  })} ${code}`;
}

// @idv1 part DS conhMZ
export function formatMoneyToParts(
  amount: number,
  currency: string,
  options: MoneyOptions = {}
): Intl.NumberFormatPart[] {
  const { format, value } = moneyFormatter(currency, options);
  if (format) {
    return format.formatToParts(value(amount));
  }
  return [{ type: "literal", value: formatMoney(amount, currency, options) }];
}

// @idv1 part DS cosSYT
export function currencySymbol(
  currency: string,
  options: WithLanguage & { display?: "symbol" | "narrowSymbol" } = {}
): string {
  const parts = formatMoneyToParts(0, currency, options);
  return parts.find((part) => part.type === "currency")?.value ?? currencyCode(currency);
}

export type ListOptions = WithLanguage & {
  type?: ListType;
  style?: ListStyle;
};

// @idv1 part DS conhMZ
export function formatList(items: Iterable<string>, options: ListOptions = {}): string {
  const { type = "conjunction", style = "long", language } = options;
  return listFormatter({ type, style, language }).format(
    Array.from(items, (item) => String(item))
  );
}

type PriceLabelOptions = {
  language?: LanguageCode;
  country?: string;
};

const LANGUAGE_CURRENCIES: Record<string, string> = {
  da: "DKK",
  de: "EUR",
  en: "USD",
  es: "EUR",
  fi: "EUR",
  fr: "EUR",
  is: "ISK",
  it: "EUR",
  ja: "JPY",
  ko: "KRW",
  nb: "NOK",
  nn: "NOK",
  no: "NOK",
  pt: "EUR",
  "pt-br": "BRL",
  sv: "SEK",
  zh: "CNY",
};

const COUNTRY_CURRENCIES: Record<string, string> = {
  US: "USD",
  USA: "USD",
  GB: "GBP",
  UK: "GBP",
  JP: "JPY",
  JPN: "JPY",
  CN: "CNY",
  CHN: "CNY",
  KR: "KRW",
  KOR: "KRW",
};

const PRICE_LABELS: Record<string, string> = {
  DKK: "kr.",
  NOK: "kr.",
  SEK: "kr.",
  ISK: "kr.",
  EUR: "€",
  USD: "$",
  GBP: "£",
  JPY: "¥",
  CNY: "¥",
  KRW: "₩",
  BRL: "R$",
};

// @idv1 part DS coJZlw
export function getPriceCurrency(options: PriceLabelOptions = {}): string {
  const country = options.country?.toUpperCase();
  if (country && COUNTRY_CURRENCIES[country]) {
    return COUNTRY_CURRENCIES[country];
  }

  const language = String(options.language || currentLanguage.value || "en")
    .toLowerCase()
    .replace(/_/g, "-");
  const primary = language.split("-")[0] ?? "";
  return LANGUAGE_CURRENCIES[language] ?? LANGUAGE_CURRENCIES[primary] ?? "USD";
}

// @idv1 part DS coJZlw
export function getPriceLabel(options: PriceLabelOptions = {}): string {
  const currency = getPriceCurrency(options);
  return (
    PRICE_LABELS[currency] ??
    currencySymbol(currency, { language: options.language })
  );
}

// @idv1 part DS coJZlw
export function formatPrice(
  amount: number,
  options: PriceLabelOptions & MoneyOptions & { currency?: string } = {}
): string {
  const { country, currency, ...money } = options;
  return formatMoney(
    amount,
    currency ?? getPriceCurrency({ language: options.language, country }),
    money
  );
}
