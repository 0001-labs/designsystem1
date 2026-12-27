import { always, eventually, now } from "@antithesishq/bombadil";
import { extract } from "@antithesishq/bombadil/browser";

const BROKEN = /(^|[^\w-])(NaN|undefined|\[object Object\])($|[^\w-])/;
const NAMED = ["aria-label", "aria-valuetext", "aria-valuenow", "title", "alt", "placeholder"];
const NUMBERS = ["aria-valuenow", "aria-valuemin", "aria-valuemax"];
const REFERENCES = ["aria-controls", "aria-labelledby", "aria-describedby", "aria-activedescendant", "aria-owns"];
const STATES = ["aria-haspopup", "aria-expanded", "aria-pressed", "aria-current"];
const LIMIT = 6;
const NARROWEST_COLUMN = 8;
const CONTROLS = "input:not([type=hidden]), select, textarea, button, [role=button], [role=checkbox], [role=radio], [role=switch], [role=tab], [role=menuitem], [role=option], [role=slider], [role=spinbutton], [role=combobox], [role=textbox]";

type Root = Document | ShadowRoot;

const shadows = (root: Root): ShadowRoot[] => [...root.querySelectorAll("*")].flatMap(element => element.shadowRoot ? [element.shadowRoot, ...shadows(element.shadowRoot)] : []);
const documents = (document: Document): Document[] => [document, ...[...document.querySelectorAll("iframe")].flatMap(frame => {
  try { return frame.contentDocument?.body ? documents(frame.contentDocument) : []; } catch { return []; }
})];
const where = (element: Element) => {
  const root = element.getRootNode();
  const host = root.nodeType === 11 && (root as ShadowRoot).host ? (root as ShadowRoot).host.localName + " " : "";
  const page = element.ownerDocument.defaultView?.frameElement ? element.ownerDocument.location.pathname + " " : "";
  return `${page}${host}${element.localName}${element.id ? "#" + element.id : ""}`;
};
const shown = (element: Element) => {
  for (let at: Element | null = element; at; at = at.parentElement ?? ((at.getRootNode() as ShadowRoot).host ?? null)) {
    const style = at.ownerDocument.defaultView!.getComputedStyle(at);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
  }
  const box = element.getBoundingClientRect();
  return box.width > 0 && box.height > 0;
};
const spoken = (node: Node): string => {
  if (node.nodeType === 3) return node.textContent ?? "";
  if (node.nodeType !== 1 && node.nodeType !== 11) return "";
  if (node.nodeType === 1) {
    const element = node as Element;
    if (element.getAttribute("aria-hidden") === "true") return "";
    if (element.getAttribute("aria-label")?.trim()) return element.getAttribute("aria-label")!;
    if (element.localName === "slot") {
      const assigned = (element as HTMLSlotElement).assignedNodes({ flatten: true });
      return (assigned.length ? assigned : [...element.childNodes]).map(spoken).join("");
    }
    if (element.shadowRoot) return spoken(element.shadowRoot);
  }
  return [...node.childNodes].map(spoken).join("");
};
const deepest = (root: Document | ShadowRoot): Element | null => {
  const active = root.activeElement;
  if (!active) return null;
  if (active.shadowRoot?.activeElement) return deepest(active.shadowRoot) ?? active;
  if (active.localName === "iframe") {
    try { const inner = (active as HTMLIFrameElement).contentDocument; if (inner?.activeElement && inner.activeElement !== inner.body) return deepest(inner); } catch { return active; }
  }
  return active;
};

const papercuts = extract(state => {
  const pages = documents(state.document);
  const components = pages.flatMap(document => shadows(document).filter(root => root.host.localName.startsWith("ds-")));
  const words: string[] = [];
  for (const root of components) {
    const walker = root.ownerDocument.createTreeWalker(root, 4);
    for (let node = walker.nextNode(); node && words.length < LIMIT; node = walker.nextNode()) {
      const text = node.textContent?.trim() ?? "";
      if (BROKEN.test(text) && node.parentElement && shown(node.parentElement)) words.push(`${where(node.parentElement)}: "${text.slice(0, 60)}"`);
    }
  }
  const named = [...components, ...pages].flatMap(root => [...root.querySelectorAll(NAMED.map(name => `[${name}]`).join(","))]);
  for (const element of named) for (const name of NAMED) {
    const value = element.getAttribute(name);
    if (value !== null && BROKEN.test(value) && words.length < LIMIT) words.push(`${where(element)} ${name}="${value.slice(0, 60)}"`);
  }
  const numbers = [...components, ...pages].flatMap(root => [...root.querySelectorAll(NUMBERS.map(name => `[${name}]`).join(","))]).flatMap(element => {
    const [value, min, max] = NUMBERS.map(name => element.getAttribute(name));
    const bad = [value, min, max].some(text => text !== null && !Number.isFinite(Number(text)))
      || (value !== null && min !== null && Number(value) < Number(min)) || (value !== null && max !== null && Number(value) > Number(max));
    return bad ? [`${where(element)} aria-valuenow="${value}" min="${min}" max="${max}"`] : [];
  }).slice(0, LIMIT);
  const references = [...components, ...pages].flatMap(root => [...root.querySelectorAll(REFERENCES.map(name => `[${name}]`).join(","))].flatMap(element => REFERENCES.flatMap(name => {
    const ids = (element.getAttribute(name) ?? "").split(/\s+/).filter(Boolean);
    const scope = element.getRootNode() as Root;
    const missing = ids.filter(id => {
      const target = scope.getElementById?.(id) ?? (scope as ShadowRoot).querySelector?.(`#${CSS.escape(id)}`);
      return !target || (target.parentElement?.shadowRoot && !target.assignedSlot);
    });
    return missing.length ? [`${where(element)} ${name}="${missing.join(" ")}" names nothing a screen reader can reach`] : [];
  }))).slice(0, LIMIT);
  const unnamed = [...components, ...pages].flatMap(root => [...root.querySelectorAll(CONTROLS)]).filter(element => {
    if ((element as HTMLButtonElement).disabled || element.closest("[inert], [aria-hidden=true]") || !shown(element)) return false;
    if (element.getAttribute("aria-label")?.trim() || element.getAttribute("aria-labelledby") || element.getAttribute("title")?.trim()) return false;
    if ((element as HTMLInputElement).labels?.length) return false;
    const type = element.getAttribute("type");
    if (element.localName === "input" && ["submit", "reset", "button"].includes(type ?? "")) return !(element as HTMLInputElement).value;
    if (element.localName === "input" || element.localName === "select" || element.localName === "textarea") return !element.getAttribute("placeholder")?.trim();
    return !spoken(element).trim() && !element.querySelector("img[alt]:not([alt=''])");
  }).slice(0, LIMIT).map(where);
  const calendars = pages.flatMap(document => [document, ...shadows(document)].flatMap(root => [...root.querySelectorAll("ds-calendar")])).flatMap(calendar => {
    const root = calendar.getRootNode() as ShadowRoot;
    if (root.host?.localName === "ds-calendar" || calendar.closest("[data-ds-sideways]") || !shown(calendar)) return [];
    const drawn = calendar.shadowRoot?.querySelector(".calendar");
    const width = calendar.ownerDocument.documentElement.clientWidth;
    const past = drawn ? Math.round(drawn.getBoundingClientRect().right - width) : 0;
    return past > 1 ? [`${where(calendar)} reaches ${past}px past a window ${width}px wide`] : [];
  }).slice(0, LIMIT);
  const views = components.filter(root => root.host.localName === "ds-header" && shown(root.host)).flatMap(root => {
    const links = [...root.querySelectorAll<HTMLAnchorElement>('a[part="view"]')];
    const problems = links.filter(link => !link.getAttribute("href")?.trim() || !spoken(link).trim() || !shown(link)
      || (link.hasAttribute("aria-current") && (link.hasAttribute("data-icon-only") || !link.querySelector("span")?.clientWidth)))
      .map(link => `${where(link)} ${link.href} lost its link or label`);
    if (links.length && root.host.slot === "bar" && root.querySelector("header")) problems.push(`${where(root.host)} nests another header in the app bar`);
    if (links.filter(link => link.hasAttribute("aria-current")).length > 1) problems.push(`${where(root.host)} marks several current views`);
    return problems;
  }).slice(0, LIMIT);
  const inPages = (selector: string) => [...components, ...pages].flatMap(root => [...root.querySelectorAll(selector)]);
  const tabs = inPages('ds-tabs[role="tablist"]').flatMap(run => {
    const choices = [...run.querySelectorAll<HTMLElement>('[role="tab"]')].filter(tab => tab.closest("ds-tabs") === run && !tab.hasAttribute("disabled") && tab.getAttribute("aria-disabled") !== "true");
    const stops = choices.filter(tab => tab.localName === "ds-button" && tab.getAttribute("control") !== "host" ? tab.getAttribute("tabindex") !== "-1" : tab.tabIndex === 0);
    return choices.length && stops.length !== 1 ? [`${where(run)} has ${stops.length} tab stops`] : [];
  }).slice(0, LIMIT);
  const buttons = inPages("ds-button:defined:not([split])").filter(button => (button.getAttribute("control") ?? "native") === "native");
  const states = buttons.flatMap(button => {
    const inner = button.shadowRoot?.querySelector('[part="control"]');
    const lost = inner ? STATES.filter(name => button.getAttribute(name) !== inner.getAttribute(name)) : [];
    return lost.length ? [`${where(button)} keeps ${lost.join(", ")} from its control`] : [];
  }).slice(0, LIMIT);
  const entries = buttons.filter(button => /^(option|menuitem)/.test(button.getAttribute("role") ?? "") && !button.hasAttribute("href") && button.closest("ds-menu, ds-select, ds-context"))
    .slice(0, LIMIT).map(button => `${where(button)} focuses a plain button inside its ${button.getAttribute("role")}`);
  const charts = inPages("ds-chart, ds-spark, ds-bars, ds-ratio, ds-range").filter(chart => (chart.getAttribute("aria-label")?.trim() || chart.getAttribute("aria-labelledby")?.trim()) && !chart.getAttribute("role"))
    .slice(0, LIMIT).map(chart => `${where(chart)} has a name but no role to carry it`);
  const columns = [...state.document.querySelectorAll<HTMLElement>(".docs-rail")].filter(shown).flatMap(rail => {
    const column = state.document.querySelector(rail.dataset.side === "contents" ? ".docs-toc" : "#docs-navigation");
    const squares = column ? column.getBoundingClientRect().width / rail.getBoundingClientRect().width : NARROWEST_COLUMN;
    return squares < NARROWEST_COLUMN - 0.1 ? [`${where(column!)} is ${squares.toFixed(1)} squares wide, under ${NARROWEST_COLUMN}`] : [];
  });
  const focus = deepest(state.document);
  const lost = focus && focus !== state.document.body && focus !== state.document.documentElement && focus.localName !== "iframe" && !shown(focus);
  return {
    no_broken_words: words,
    aria_numbers_are_numbers: numbers,
    aria_references_resolve: references,
    focus_stays_visible: lost ? [where(focus)] : [],
    controls_have_names: unnamed,
    calendar_fits_the_window: calendars,
    header_views_keep_names: views,
    tabs_are_one_stop: tabs,
    button_states_reach_the_control: states,
    menu_entries_take_focus: entries,
    named_charts_have_a_role: charts,
    docs_columns_fit_their_words: columns,
  };
});

const holds = (failing: () => boolean, seconds: number) => always(now(failing).implies(eventually(() => !failing()).within(seconds, "seconds")));

export const no_broken_words = holds(() => papercuts.current.no_broken_words.length > 0, 3);
export const aria_numbers_are_numbers = holds(() => papercuts.current.aria_numbers_are_numbers.length > 0, 3);
export const aria_references_resolve = holds(() => papercuts.current.aria_references_resolve.length > 0, 3);
export const controls_have_names = holds(() => papercuts.current.controls_have_names.length > 0, 3);
export const focus_stays_visible = holds(() => papercuts.current.focus_stays_visible.length > 0, 3);
export const calendar_fits_the_window = holds(() => papercuts.current.calendar_fits_the_window.length > 0, 3);
export const header_views_keep_names = holds(() => papercuts.current.header_views_keep_names.length > 0, 3);
export const tabs_are_one_stop = holds(() => papercuts.current.tabs_are_one_stop.length > 0, 3);
export const button_states_reach_the_control = holds(() => papercuts.current.button_states_reach_the_control.length > 0, 3);
export const menu_entries_take_focus = holds(() => papercuts.current.menu_entries_take_focus.length > 0, 3);
export const named_charts_have_a_role = holds(() => papercuts.current.named_charts_have_a_role.length > 0, 3);
export const docs_columns_fit_their_words = holds(() => papercuts.current.docs_columns_fit_their_words.length > 0, 3);
