import { html } from "lit";
import "@0001-labs/design-system-1/ds1/1-root/tooltips";
import "@0001-labs/design-system-1/ds1/1-root/controls.css";
import "@0001-labs/design-system-1/ds1/2-core/ds-checkbox";
import "@0001-labs/design-system-1/ds1/2-core/ds-color";
import "@0001-labs/design-system-1/ds1/2-core/ds-file-picker";
import "@0001-labs/design-system-1/ds1/2-core/ds-input";
import "@0001-labs/design-system-1/ds1/2-core/ds-swatch";
import "@0001-labs/design-system-1/ds1/3-unit/ds-select";
import "@0001-labs/design-system-1/ds1/3-unit/ds-tabs";
import "@0001-labs/design-system-1/ds1/4-page/ds-app";
import { AppElement, defineElement } from "../../lib/element";
import { builderMarkup } from "./markup";
import "./icon-builder.css";

export class IconBuilder extends AppElement {
  override connectedCallback() {
    super.connectedCallback();
    document.title = "Icon builder · Design system 1";
  }

  override firstUpdated() {
    const host = this.querySelector<HTMLElement>("[data-builder]")!;
    host.innerHTML = builderMarkup();
    void import("./editor");
  }

  override render() {
    return html`<ds-app name="Icon builder" home="/" class="icon-builder">
      <main data-builder></main>
    </ds-app>`;
  }
}
defineElement("ds1-icon-builder", IconBuilder);
