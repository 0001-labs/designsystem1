import { measures } from "./measures";

export type ScalingMode = "auto" | "fixed" | "fluid";

export type ScalingSnap = "layout" | "pixel" | false;

export interface ScalingConfig {
  mode: ScalingMode;
  baseWidth: number;
  minScale: number;
  maxScale: number;
  snap?: ScalingSnap;
  desktop?: "aligned";
  columns?: "even";
  leftover?: "top" | "bottom";
}

export interface AlignedGrid {
  factor: number;
  columns: number;
  rows: number;
  top: number;
}

export interface ScalingOptions extends Partial<ScalingConfig> {
  root?: HTMLElement;
  surface?: HTMLElement | boolean;
}

export const defaultScalingConfig: ScalingConfig = {
  mode: "auto",
  desktop: "aligned",
  leftover: "bottom",
  baseWidth: 280,
  minScale: 0.75,
  maxScale: 2.0,
};

const SQUARE = measures.square;
const LAYOUT_STEPS = 64;

export function toLayoutStep(factor: number): number {
  return Math.round(factor * SQUARE * LAYOUT_STEPS) / (SQUARE * LAYOUT_STEPS);
}

export function toDevicePixel(factor: number, pixelRatio = 1): number {
  const ratio = pixelRatio > 0 ? pixelRatio : 1;
  return Math.floor(factor * SQUARE * ratio) / (SQUARE * ratio);
}

export function calculateScalingFactor(viewportWidth: number, config: ScalingConfig = defaultScalingConfig, pixelRatio = 1): number {
  if (config.mode === "fixed") return 1;
  const factor = Math.max(config.minScale, Math.min(config.maxScale, viewportWidth / config.baseWidth));
  if (config.snap === "layout") return toLayoutStep(factor);
  if (config.snap === "pixel") return toDevicePixel(factor, pixelRatio);
  return Number(factor.toFixed(3));
}

export function alignedGrid(width: number, height: number, snap: ScalingSnap = false, pixelRatio = 1, columns?: "even"): AlignedGrid {
  if (!(width > 0)) return { factor: 1, columns: 0, rows: 0, top: 0 };
  const across = width / SQUARE;
  const step = columns === "even" ? 2 : 1;
  const fewer = Math.max(step, Math.floor(across / step) * step);
  const more = Math.max(step, Math.ceil(across / step) * step);
  const count = across / fewer - 1 <= 1 - across / more ? fewer : more;
  const exact = width / (count * SQUARE);
  const factor = snap === "layout" ? toLayoutStep(exact) : snap === "pixel" ? toDevicePixel(exact, pixelRatio) : exact;
  const unit = SQUARE * factor;
  const rows = height > 0 ? Math.floor(height / unit + 1e-9) : 0;
  const top = height > 0 ? Math.max(0, Number((height - rows * unit).toFixed(4))) : 0;
  return { factor, columns: count, rows, top };
}

export const handheldFrame = "ds1-handheld";

export function detectMobileDevice(view: Window | undefined = typeof window === "undefined" ? undefined : window): boolean {
  if (typeof navigator === "undefined" || !view) return false;
  if (view.parent !== view && view.name === handheldFrame) return true;
  const agent = navigator.userAgent || navigator.vendor || "";
  const byAgent = /Mobile|Android|iP(ad|hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)|Windows Phone|Phone|Tablet/i.test(agent);
  const touch = (navigator.maxTouchPoints || 0) > 1;
  const narrow = Math.min(view.innerWidth || 0, view.innerHeight || 0) <= 820;
  return byAgent || (touch && narrow);
}

export function screenWidth(view: Window = window): number {
  const { width = 0, height = 0 } = view.screen ?? {};
  if (!width || !height) return 0;
  const turn = view.screen.orientation?.type;
  const landscape = turn ? turn.startsWith("landscape") : view.matchMedia?.("(orientation: landscape)").matches ?? width > height;
  return landscape ? Math.max(width, height) : Math.min(width, height);
}

export function applyPage(root: HTMLElement, config: Partial<ScalingConfig>): number {
  const frame = root.ownerDocument.documentElement, view = root.ownerDocument.defaultView ?? window;
  const mobile = detectMobileDevice(view);
  root.toggleAttribute("data-mobile", mobile);
  root.toggleAttribute("data-desktop-aligned", !mobile);
  const page = frame.clientWidth || view.innerWidth || 0;
  const held = mobile ? screenWidth(view) : 0;
  const width = held ? Math.min(page, held) : page;
  const settings = { ...defaultScalingConfig, ...config };
  const pixelRatio = view.devicePixelRatio || 1;
  const aligned = mobile ? null : alignedGrid(width, frame.clientHeight || view.innerHeight || 0, false, pixelRatio, settings.columns);
  const factor = aligned?.factor ?? calculateScalingFactor(width, settings, pixelRatio);
  root.style.setProperty("--ds-sf", String(factor));
  const top = settings.leftover === "top";
  root.toggleAttribute("data-ds-grid-bottom-anchored", Boolean(aligned && top));
  const grid = {
    "--ds-grid-columns": aligned?.columns,
    "--ds-grid-rows": aligned?.rows,
    "--ds-grid-top": aligned && top ? `${aligned.top}px` : undefined,
    "--ds-grid-bottom": aligned && !top ? `${aligned.top}px` : undefined,
  };
  for (const [property, value] of Object.entries(grid)) {
    if (value === null || value === undefined) root.style.removeProperty(property);
    else root.style.setProperty(property, String(value));
  }
  return factor;
}

const PAGE = Symbol.for("ds1.page-scale");
type PageScale = {
  config: ScalingConfig;
  refresh: () => void;
  stop?: () => void;
};

export function pageScale(): PageScale {
  const host = window as Window & { [PAGE]?: PageScale };
  if (host[PAGE]) return host[PAGE];
  const root = document.documentElement;
  const state: PageScale = {
    config: defaultScalingConfig,
    refresh() {
      const { config } = state;
      const factor = !state.stop && root.hasAttribute("data-ds-scaling-managed")
        ? Number(root.style.getPropertyValue("--ds-sf")) || 1
        : applyPage(root, config);
      window.dispatchEvent(new CustomEvent("scaling-changed", { detail: { scalingFactor: factor, config } }));
    },
  };
  host[PAGE] = state;
  window.addEventListener("resize", state.refresh);
  window.addEventListener("orientationchange", state.refresh);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", state.refresh, { once: true });
  state.refresh();
  return state;
}

export function updatePageScale(config: Partial<ScalingConfig> = {}): void {
  const page = pageScale();
  page.config = { ...page.config, ...config };
  page.refresh();
}

export function startPageScale(config: Partial<ScalingConfig>): () => void {
  const page = pageScale();
  const stop = () => {
    if (page.stop !== stop) return;
    delete page.stop;
    page.config = defaultScalingConfig;
    page.refresh();
  };
  page.stop = stop;
  updatePageScale(config);
  return stop;
}
