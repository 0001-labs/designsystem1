import type { TranslationsFile } from "./current-language";

export type WordFiles = Readonly<Record<string, () => Promise<{ default: TranslationsFile }>>>;

const FILES = Symbol.for("design-system-1.word-files");
const READERS = Symbol.for("design-system-1.word-file-readers");
const registry = globalThis as unknown as Record<symbol, unknown[] | undefined>;

export const wordFiles = () => (registry[FILES] ??= []) as WordFiles[];
const readers = () => (registry[READERS] ??= []) as (() => void)[];

export function followWordFiles(reader: () => void): void {
  readers().push(reader);
}

export function addWords(files: WordFiles): void {
  wordFiles().push(files);
  for (const read of readers()) read();
}
