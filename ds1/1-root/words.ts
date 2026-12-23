import type { ReactiveControllerHost } from "lit";
import type { TranslationParams } from "./current-language";

const TRANSLATE = Symbol.for("design-system-1.translate");
const LANGUAGE = Symbol.for("design-system-1.language");
const registry = globalThis as unknown as Record<symbol, unknown>;
const TABLE_ELEMENTS = 'script[data-ds-one-translations], meta[name="ds-one:translations"], link[rel="ds-one-translations"]';

type Words = {
  translate: (key: string, params?: TranslationParams) => string;
  language: () => string;
};

let loading: Promise<typeof import("./current-language")> | undefined;
let asked = false;

export function provideWords(words: Words): void {
  registry[TRANSLATE] = words.translate;
  registry[LANGUAGE] = words.language;
}

const provided = <T>(name: symbol): T | undefined => (typeof registry[name] === "function" ? (registry[name] as T) : undefined);

export const wordsReady = (): boolean => provided(TRANSLATE) !== undefined;
export const chosenLanguage = (): string | undefined => provided<Words["language"]>(LANGUAGE)?.();

function pageAsksForLanguages(): boolean {
  if (asked) return true;
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  asked = Boolean(window.DS_ONE_I18N || window.DS_ONE_TRANSLATIONS || window.DS_ONE_TRANSLATIONS_FILE || document.querySelector(TABLE_ELEMENTS));
  return asked;
}

export function loadLanguages(): Promise<typeof import("./current-language")> {
  return (loading ??= import("./current-language").catch(error => {
    loading = undefined;
    throw error;
  }));
}

const WORD_EVENTS = ["language-changed", "translations-loaded"] as const;
const listeners = new Set<() => void>();
let changes = 0;
let listening = false;

function announce(): void {
  changes++;
  for (const listener of [...listeners]) listener();
}

function listen(): void {
  if (listening || typeof window === "undefined") return;
  listening = true;
  for (const name of WORD_EVENTS) window.addEventListener(name, announce);
}

export function followWords(host: ReactiveControllerHost, listener: () => void = () => host.requestUpdate()): void {
  let seen = changes;
  const heard = () => {
    seen = changes;
    listener();
  };
  host.addController({
    hostConnected() {
      listen();
      listeners.add(heard);
      if (seen !== changes) heard();
    },
    hostDisconnected() { listeners.delete(heard); },
  });
}

export function getText(key: string, params?: TranslationParams): string {
  const translate = provided<Words["translate"]>(TRANSLATE);
  if (translate) return String(translate(key, params));
  if (pageAsksForLanguages()) void loadLanguages();
  return params ? key.replace(/\{\{?(\w+)\}?\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole)) : key;
}
