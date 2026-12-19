import "./grid";
import { applyPage, calculateScalingFactor, defaultScalingConfig, startPageScale, type ScalingConfig, type ScalingOptions } from "./page-scale";
export { alignedGrid, calculateScalingFactor, defaultScalingConfig, detectMobileDevice, handheldFrame, screenWidth, toDevicePixel, toLayoutStep } from "./page-scale";
export type { AlignedGrid, ScalingConfig, ScalingMode, ScalingOptions, ScalingSnap } from "./page-scale";

function surfacesOf(surface: ScalingOptions["surface"]): HTMLElement[] {
  if (!surface) return [];
  if (surface === true) return Array.from(document.querySelectorAll<HTMLElement>("[data-ds-surface]"));
  return [surface];
}

function applySurface(surface: HTMLElement, target: HTMLElement, config: Partial<ScalingConfig>): number {
  const factor = calculateScalingFactor(surface.clientWidth || 0, { ...defaultScalingConfig, ...config }, window.devicePixelRatio || 1);
  target.style.setProperty("--ds-sf", String(factor));
  return factor;
}

export function applyScaling(options: ScalingOptions = {}): number {
  if (typeof document === "undefined" || typeof window === "undefined") return 1;
  const { root, surface, ...config } = options;
  if (surface) {
    const factors = surfacesOf(surface).map(element => applySurface(element, (surface !== true && root) || element, config));
    return factors[0] ?? 1;
  }
  return applyPage(root ?? document.documentElement, config);
}

export function startScaling(options: ScalingOptions = {}): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};
  const { root, surface, ...config } = options;
  if (!surface && (!root || root === document.documentElement)) return startPageScale(config);
  const surfaces = surfacesOf(surface);
  const apply = () => {
    if (!surface) applyPage(root!, config);
    else for (const element of surfaces) applySurface(element, (surface !== true && root) || element, config);
  };
  apply();
  const observer = surfaces.length && typeof ResizeObserver === "function" ? new ResizeObserver(apply) : null;
  for (const element of surfaces) observer?.observe(element);
  window.addEventListener("resize", apply);
  window.addEventListener("orientationchange", apply);
  return () => {
    observer?.disconnect();
    window.removeEventListener("resize", apply);
    window.removeEventListener("orientationchange", apply);
  };
}
