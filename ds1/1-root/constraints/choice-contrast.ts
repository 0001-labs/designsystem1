import { colorReader, composite, contrastRatio, paintedParent, watchPaint, TEXT_CONTRAST_MINIMUM, type RGBA } from "./text-contrast";

export class ChoiceContrast {
  private stop?: () => void;
  constructor(private readonly host: HTMLElement, private readonly controls: () => HTMLElement[]) {}
  connect() { this.stop ??= watchPaint(this.host, () => this.resolve()); }
  disconnect() { this.stop?.(); this.stop = undefined; }
  resolve() {
    const view = this.host.ownerDocument.defaultView;
    if (!view || !this.host.isConnected) return;
    const read = colorReader(this.host.ownerDocument);
    for (const control of this.controls()) {
      control.style.removeProperty("--_ds-choice-ink");
      let background: RGBA = [0, 0, 0, 0];
      for (let node: Element | null = control; node && background[3] < 1; node = paintedParent(node)) {
        const fill = read(view.getComputedStyle(node).backgroundColor);
        if (fill) background = composite(background, fill);
      }
      if (background[3] < 1) continue;
      const preferred = read(view.getComputedStyle(control).color);
      if (preferred && contrastRatio(composite(preferred, background), background) >= TEXT_CONTRAST_MINIMUM) continue;
      const black: RGBA = [0, 0, 0, 1], white: RGBA = [1, 1, 1, 1];
      control.style.setProperty("--_ds-choice-ink", contrastRatio(black, background) >= contrastRatio(white, background) ? "#000000" : "#ffffff");
    }
  }
}
