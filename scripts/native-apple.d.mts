export type Tree = (path: string, filter?: { only?: RegExp; skip?: RegExp }) => Map<string, Buffer>;
export interface PackageContext { read: (path: string) => Buffer; tree: Tree; fonts?: string[]; sources?: boolean }
export declare const appleFonts: Record<string, string>;
export declare const appleFontsAlways: string[];
export declare function iconNames(tree: Tree): string[];
export declare function applePackage(context: PackageContext): Map<string, Buffer | string>;
