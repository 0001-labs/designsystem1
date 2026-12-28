import type { ToastId } from "./toast-queue";

export class ToastFocus {
  private previous?: HTMLElement;

  constructor(
    private host: HTMLElement,
    private count: () => number,
    private change: (focused: boolean) => void,
  ) {}

  enter = (event: FocusEvent) => {
    const from = event.relatedTarget;
    if (from instanceof HTMLElement && !this.host.shadowRoot?.contains(from)) this.previous = from;
    this.change(true);
  };

  leave = (event: FocusEvent) => {
    if (event.relatedTarget instanceof Node && this.host.shadowRoot?.contains(event.relatedTarget)) return;
    this.previous = undefined;
    this.change(false);
  };

  hotkey = (event: KeyboardEvent) => {
    if (event.altKey && event.code === "KeyT" && this.count()) {
      const active = document.activeElement;
      if (active instanceof HTMLElement && !this.host.shadowRoot?.activeElement && active !== document.body) this.previous = active;
      this.host.shadowRoot?.querySelector("ol")?.focus();
    } else if (event.key === "Escape") this.restore();
  };

  restore(id?: ToastId) {
    if ((this.host.getRootNode() as Document | ShadowRoot).activeElement !== this.host) return;
    const active = this.host.shadowRoot?.activeElement;
    if (!(active instanceof HTMLElement)) return;
    if (id !== undefined) {
      const item = active.closest(".toast");
      if (item ? item.querySelector<HTMLElement>(".body")?.dataset.id !== String(id) : this.count() > 1) return;
    }
    this.previous?.focus({ preventScroll: true });
    if (this.host.shadowRoot?.activeElement === active) active.blur();
  }
}
