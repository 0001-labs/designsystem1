import { unsafeCSS, type CSSResult } from "lit";
import metricsText from "./component-metrics.css?inline";

const shared = new Map<string, CSSResult>();

export function sheet(text: string): CSSResult {
  let result = shared.get(text);
  if (!result) shared.set(text, result = unsafeCSS(text));
  return result;
}

export const metrics = sheet(metricsText);
