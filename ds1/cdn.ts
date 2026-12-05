import "./1-root/colrAj-device/device";
import "./1-root/i18n";
import { autoloadComponents } from "./autoload";

export * from "./1-root/colrAj-device/device";
export * from "./1-root/grid";
export * from "./1-root/coFNaq-constraints/constraints/constraint-shortcut";
export * from "./1-root/cokDUR-tooltip/tooltips";
export * from "./1-root/i18n";
export * from "./1-root/coVuTP-preferences/preferences";
export * from "./1-root/coexGN-theming/theme";
export * from "./1-root/coFcoA-shape/shape";
export * from "./1-root/keys";
export * from "./1-root/component-visibility";
export * from "./4-page/coRgty-app/app-scale";
export { reportFailure, FAILURE_EVENT } from "./1-root/failures";
export type { Failure } from "./1-root/failures";
export { autoloadComponents, autoloadedTags, loadComponent } from "./autoload";

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => void autoloadComponents(), { once: true });
  else void autoloadComponents();
}
