import type { WordFiles } from "../../1-root/word-files";

export const SHEET_WORDS: WordFiles = {
  da: () => import("./words/sheet-da.json"),
  de: () => import("./words/sheet-de.json"),
  en: () => import("./words/sheet-en.json"),
  es: () => import("./words/sheet-es.json"),
  fi: () => import("./words/sheet-fi.json"),
  fr: () => import("./words/sheet-fr.json"),
  is: () => import("./words/sheet-is.json"),
  it: () => import("./words/sheet-it.json"),
  ja: () => import("./words/sheet-ja.json"),
  ko: () => import("./words/sheet-ko.json"),
  nb: () => import("./words/sheet-nb.json"),
  pt: () => import("./words/sheet-pt.json"),
  "pt-BR": () => import("./words/sheet-pt-BR.json"),
  sv: () => import("./words/sheet-sv.json"),
  zh: () => import("./words/sheet-zh.json"),
};
