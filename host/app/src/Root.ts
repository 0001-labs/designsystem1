import { html, type TemplateResult } from "lit";
import { until } from "lit/directives/until.js";
import { DASH_HOST } from "../../../shared/dash";
import { AppElement, defineElement } from "./lib/element";
import { button, loading } from "./lib/ui";
import { currentLocation } from "./router";
import "./AppShell";

const splash = () => html`<div class="route-splash" data-testid="route-splash">${loading("Loading")}</div>`;

const screens = {
  "ds1-system-workbench": () => import("./SystemWorkbench"),
  "ds1-dash": () => import("./screens/Dash"),
  "ds1-base-editor": () => import("./screens/BaseEditor"),
  "ds1-component-editor": () => import("./screens/ComponentEditor"),
  "ds1-icon-builder": () => import("./screens/iconBuilder/IconBuilder"),
};

type Screen = keyof typeof screens;
const pending = new Map<Screen, Promise<unknown>>();

function prepare(name: Screen) {
  let load = pending.get(name);
  if (!load) {
    load = screens[name]().catch(error => { pending.delete(name); throw error; });
    pending.set(name, load);
  }
  return load;
}

function screen(name: Screen, content: TemplateResult) {
  if (customElements.get(name)) return content;
  return until(prepare(name).then(() => content, () => html`<div class="route-splash">
    <p role="alert">This screen could not load.</p>
    ${button("Reload", () => window.location.reload())}
  </div>`), splash());
}

function docsPage(path: string, query: URLSearchParams): string | null {
  if (document.documentElement.hasAttribute("data-docs-embed")) return null;
  if (path === "/" || path === "/playground") return "/libraries/playground/";
  if (path !== "/base") return null;
  const kept = new URLSearchParams();
  for (const key of ["component", "view"]) if (query.get(key)) kept.set(key, query.get(key)!);
  return `/libraries/design-system-1/${kept.size ? `?${kept}` : ""}`;
}

export class AppRoutes extends AppElement {
  #path: string | null = null;

  override willUpdate() {
    const { path } = currentLocation.get();
    if (path === this.#path) return;
    this.#path = path;
    const destination = docsPage(path, new URLSearchParams(window.location.search));
    if (destination) window.location.replace(destination);
  }

  override render() {
    const { path, search } = currentLocation.get();
    if (path === "/" || path === "/playground") return screen("ds1-system-workbench", html`<ds1-system-workbench></ds1-system-workbench>`);
    if (path === "/base") return search.get("view") === "tokens"
      ? screen("ds1-base-editor", html`<ds1-base-editor></ds1-base-editor>`)
      : screen("ds1-component-editor", html`<ds1-component-editor></ds1-component-editor>`);
    return html`<div class="route-splash">
      <p class="ds-text">That page does not exist.</p>
      ${button("Go to the documentation", () => window.location.assign("/"))}
    </div>`;
  }
}
defineElement("ds1-routes", AppRoutes);

export class AppRoot extends AppElement {
  override render() {
    const { hostname } = window.location;
    if (hostname === DASH_HOST) return screen("ds1-dash", html`<ds1-dash></ds1-dash>`);
    if (hostname === "icon.designsystem1.com") return screen("ds1-icon-builder", html`<ds1-icon-builder></ds1-icon-builder>`);
    return html`<ds1-shell .content=${html`<ds1-routes></ds1-routes>`}></ds1-shell>`;
  }
}
defineElement("ds1-root", AppRoot);
