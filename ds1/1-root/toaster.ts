import { feedbackWord } from "./feedback-words";
import bell from "../x-icon/bell.svg?raw";
import check from "../x-icon/check.svg?raw";
import close from "../x-icon/close.svg?raw";
import warning from "../x-icon/warning.svg?raw";
import { setFallbackToaster } from "./toast-queue";
import { ToastStack, type ToasterOptions } from "./toast-stack";

export { toast } from "./toast-queue";
export type { ToastButton, ToastData, ToastId, ToastOptions, ToastPosition, ToastPromiseMessages, ToastType } from "./toast-queue";
export type { ToasterOptions } from "./toast-stack";

const INK = /(fill|stroke)=("|')(#1E1E1E|#2A2A2A|#000000|#000|black)\2/gi;
const SVGS: Record<string, string> = Object.fromEntries(
  Object.entries({ bell, check, close, warning })
    .map(([name, svg]) => [name, svg.replace(INK, '$1="currentColor"')]),
);

let settings: ToasterOptions = {};
let current: ToastStack | undefined;

export function configureToaster(options: ToasterOptions): void {
  settings = { ...settings, ...options };
  current?.render();
}

function icon(name: string): Element | undefined {
  const template = document.createElement("template");
  template.innerHTML = SVGS[name] ?? "";
  return template.content.firstElementChild ?? undefined;
}

function attach(): void {
  if (current && !current.host.isConnected) document.body.appendChild(current.host);
}

export function pageToaster(): HTMLElement | undefined {
  if (typeof document === "undefined" || !document.body) return undefined;
  if (!current) {
    current = new ToastStack(() => ({
      ...settings,
      label: settings.label ?? feedbackWord("Messages"),
      closeLabel: settings.closeLabel ?? feedbackWord("Close"),
      icon,
    }), attach);
    window.addEventListener("language-changed", () => current?.render());
  }
  attach();
  current.connect();
  return current.host;
}

setFallbackToaster(() => { pageToaster(); });

if (typeof document !== "undefined") {
  const ready = () => { if (typeof customElements === "undefined" || !customElements.get("ds-message")) pageToaster(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready, { once: true });
  else ready();
}
