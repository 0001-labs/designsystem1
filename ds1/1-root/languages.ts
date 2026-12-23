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

const ALIASES = new Map<string, Language>(
  LANGUAGES.flatMap((code) => [code.toLowerCase(), ...LANGUAGE_METADATA[code].aliases].map((alias): [string, Language] => [alias, code])),
);

const ORDER = new Map<string, number>(LANGUAGES.map((code, index) => [code, index]));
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
export function normalizeLanguage(
  input: string | null | undefined,
  fallback?: Language,
  languages?: readonly Language[]
): Language;
export function normalizeLanguage(
  input: string | null | undefined,
  fallback: null,
  languages?: readonly Language[]
): Language | null;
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

export type LanguageChoice = {
  languages?: readonly string[];
  persist?: boolean;
  storageKey?: string;
};

export const languageStorageKey = ({ storageKey }: LanguageChoice = {}): string => storageKey || "language";

export function storedLanguage(choice: LanguageChoice = {}): string | null {
  if (choice.persist === false) return null;
  try {
    return window.localStorage.getItem(languageStorageKey(choice)) || null;
  } catch {
    return null;
  }
}

export function fileLanguage(language: string, configured?: readonly string[]): string | null {
  const primary = extractPrimarySubtag(language);
  if (!configured?.length) return primary || null;
  const normalized = (language || "").toLowerCase().replace("_", "-");
  return configured.find((code) => code.toLowerCase() === normalized)
    ?? configured.find((code) => code.toLowerCase() === primary)
    ?? null;
}

export function preferredLanguage(tag: string, configured?: readonly string[]): string | null {
  if (!tag) return null;
  const members = configured?.length ? configured.filter(isLanguage) : LANGUAGES;
  const match = members.length ? normalizeLanguage(tag, null, members) : null;
  return match ?? (configured?.length ? fileLanguage(tag, configured) : null);
}

export function browserLanguage({ languages }: LanguageChoice = {}): string {
  if (typeof navigator === "undefined" || !navigator) return DEFAULT_LANGUAGE;
  const candidates = [navigator.language, ...(Array.isArray(navigator.languages) ? navigator.languages : [])].filter((tag): tag is string => Boolean(tag));
  for (const candidate of candidates) {
    const preferred = preferredLanguage(candidate, languages);
    if (preferred) return preferred;
  }
  return (!languages?.length && candidates[0]) || DEFAULT_LANGUAGE;
}

export const startLanguage = (choice?: LanguageChoice): string => storedLanguage(choice) || browserLanguage(choice);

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
export function languageOrder(code: string): number {
  const normalized = String(code ?? "").toLowerCase().replace(/_/g, "-");
  const member = ALIASES.get(normalized) ?? ALIASES.get(primarySubtag(normalized));
  return member ? (ORDER.get(member) ?? LANGUAGES.length) : LANGUAGES.length;
}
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

export function extractPrimarySubtag(code: string): string {
  if (!code) {
    return "";
  }
  return code.toLowerCase().split(/[-_]/)[0] ?? "";
}

const DISPLAY_NAME_CACHE = new Map<string, Intl.DisplayNames>();
let displayNameFallbackWarningShown = false;

function getDisplayNameForLocale(
  locale: string,
  code: string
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

function getFallbackDisplayName(code: string): string | undefined {
  const language = normalizeLanguage(code, null);
  return language ? LANGUAGE_METADATA[language].label : undefined;
}
export function getLanguageDisplayName(
  code: string,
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

  localesToTry.push(DEFAULT_LANGUAGE);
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
