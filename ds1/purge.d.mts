export interface UsedNames {
  named(name: string): boolean;
  tagged(name: string): boolean;
  read(token: string): boolean;
  add(sources: Iterable<string>): void;
}
export function usedNames(): UsedNames;
export function createPurge(used: UsedNames, sheets?: Iterable<string>, dropped?: Set<string>): (css: string) => string;
export function purge(css: string, sources: string | Iterable<string>): string;
