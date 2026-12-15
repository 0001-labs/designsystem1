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
  const stopScaling = startScaling({ leftover: anchor === "top" ? "bottom" : "top" });
  const stop = () => {
    if (started[STARTED] !== stop) return;
    stopScaling();
    delete started[STARTED];
  };
  started[STARTED] = Object.assign(stop, { anchor });
  return stop;
}
