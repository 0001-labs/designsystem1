export interface UsedNames {
  named(name: string): boolean;
  tagged(name: string): boolean;
  read(token: string): boolean;
  add(sources: Iterable<string>): void;
}
export function usedNames(): UsedNames;
export function namesInModule(file: string, text: string): string;
export function namesInScript(text: string): string;
export function namesInPage(html: string): string;
export function createPurge(used: UsedNames, sheets?: Iterable<string>, dropped?: Set<string>): (css: string) => string;
export function purge(css: string, sources: string | Iterable<string>): string;
