// @idv1 owns DS coRgty
import "../1-root/grid";
import { startScaling } from "../1-root/scaling";

const STARTED = Symbol.for("ds1.app-scale");
export type AppGridAnchor = "top" | "bottom";
type Started = { [STARTED]?: (() => void) & { anchor?: AppGridAnchor } };

export function startAppScale(options: { anchor?: AppGridAnchor } = {}): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};
  const started = window as unknown as Started;
  const running = started[STARTED];
  const anchor: AppGridAnchor = options.anchor === "bottom" ? "bottom" : "top";
  if (running && (!options.anchor || running.anchor === anchor)) return running;
  running?.();
  const root = document.documentElement;
  root.setAttribute("data-ds-scaling-managed", "");
  const stopScaling = startScaling({ desktop: "aligned", leftover: anchor === "top" ? "bottom" : "top" });
  const stop = () => {
    if (started[STARTED] !== stop) return;
    stopScaling();
    root.removeAttribute("data-ds-scaling-managed");
    delete started[STARTED];
  };
  started[STARTED] = Object.assign(stop, { anchor });
  return stop;
}
