import { html } from "lit";
import { editorSearch, type EditorNavigation, type EditorView } from "../../../shared/editor-navigation";
import { COMPONENTS, componentSpec } from "./component-specs";
import { AppElement, defineElement } from "./lib/element";
import { currentLocation, navigate } from "./router";

export class AppShell extends AppElement {
  static properties = { content: { attribute: false } };
  declare content: unknown;

  #reported: string | null = null;

  #editor(): EditorNavigation | null {
    const { path, search } = currentLocation.get();
    if (path !== "/base") return null;
    const view: EditorView = search.get("view") === "history" || search.get("view") === "tokens" ? search.get("view") as EditorView : null;
    return { components: COMPONENTS.map(({ id, name }) => ({ id, name })), component: componentSpec(search.get("component")).id, view };
  }

  #report = () => {
    const editor = this.#editor();
    if (editor) window.parent.postMessage({ type: "ds1:editor-navigation", ...editor }, window.location.origin);
  };

  #receive = (event: MessageEvent) => {
    if (event.origin !== window.location.origin || event.source !== window.parent) return;
    if (event.data?.type === "ds1:editor-navigation-request") this.#report();
    if (event.data?.type === "ds1:editor-open" && currentLocation.get().path === "/base") {
      const { component, view } = event.data as { component?: unknown; view?: unknown };
      const chosen: EditorView = view === "history" || view === "tokens" ? view : null;
      const search = editorSearch(typeof component === "string" ? componentSpec(component).id : null, chosen, currentLocation.get().search);
      navigate(`/base?${search}`);
    }
  };

  override connectedCallback() {
    super.connectedCallback();
    window.addEventListener("message", this.#receive);
  }

  override disconnectedCallback() {
    window.removeEventListener("message", this.#receive);
    this.#reported = null;
    super.disconnectedCallback();
  }

  override updated() {
    if (!this.isConnected) return;
    const editor = JSON.stringify(this.#editor());
    if (editor === this.#reported) return;
    this.#reported = editor;
    this.#report();
  }

  override render() {
    return html`<div class="app-shell"><div class="app-content">${this.content}</div></div>`;
  }
}
defineElement("ds1-shell", AppShell);
