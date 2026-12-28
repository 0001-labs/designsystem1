export type ComponentVisibility = "public" | "extension";
export const COMPONENT_VISIBILITY: Readonly<Record<string, ComponentVisibility>> = {
  "spacing-handle": "extension",
  "loading": "extension",
  "gap": "extension",
  "composer": "extension",
  "token": "extension",
  "token-field": "extension",
  "container": "extension",
  "window": "extension",
  "device-bezel": "extension",
  "app-chrome": "extension",
};
export function componentVisibility(name: string): ComponentVisibility {
  return COMPONENT_VISIBILITY[name.replace(/^ds-/, "")] ?? "public";
}
export function isPublicComponent(name: string): boolean {
  return componentVisibility(name) === "public";
}
