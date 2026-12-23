import { LitElement, html, type PropertyValues } from "lit";
import { define } from "../1-root/define";
import { metrics, sheet } from "../1-root/sheets";
import { CutFades } from "../1-root/cut-fade";
import { chosenLanguage, followWords, getText, loadLanguages, wordsReady } from "../1-root/words";
import styles from "./styles/ds-text.css?inline";

const SIMPLIFIED = ["hans", "cn", "sg"];
const TRADITIONAL = ["hant", "tw", "hk", "mo"];

function characters(language: string): string | undefined {
  const [main, ...parts] = language.toLowerCase().split(/[-_]/).filter(Boolean);
  if (main === "ja") return "ja";
  if (main !== "zh") return undefined;
  if (parts.some(part => SIMPLIFIED.includes(part))) return "zh-hans";
  return parts.some(part => TRADITIONAL.includes(part)) ? "zh-hant" : "zh";
}

export class Text extends LitElement {
  static properties = {
    text: { type: String, reflect: true },
    literal: { type: Boolean, reflect: true },
    tone: { type: String, reflect: true },
    size: { type: String, reflect: true },
    strong: { type: Boolean, reflect: true },
    wrap: { type: Boolean, reflect: true },
  };

  static styles = [metrics, sheet(styles)];

  declare text: string;
  declare literal: boolean;
  declare tone?: "muted" | "title" | "warning" | "danger";
  declare size?: "small" | "heading" | "display";
  declare strong: boolean;
  declare wrap: boolean;
  private slotKey = "";
  private cuts?: CutFades;

  constructor() {
    super();
    this.text = "";
    this.literal = false;
    this.strong = false;
    this.wrap = false;
    followWords(this);
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.text || this.literal) return;
    const words = this.textContent?.trim();
    if (!words) return;
    this.slotKey = words;
    this.textContent = "";
    if (this.hasUpdated) this.requestUpdate();
  }

  private get key(): string { return this.text || this.slotKey; }

  protected scheduleUpdate(): void | Promise<unknown> {
    if (this.literal || !this.key || wordsReady()) return super.scheduleUpdate();
    return loadLanguages()
      .catch(error => console.error("Error loading words for key:", this.key, error))
      .then(() => super.scheduleUpdate());
  }

  protected willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    const language = characters(chosenLanguage() ?? "");
    if (language) this.setAttribute("data-language", language);
    else this.removeAttribute("data-language");
    if (this.literal && !this.wrap) this.cuts ??= new CutFades(this, { targets: () => (this.literal && !this.wrap ? [this] : []), text: true });
  }

  render() {
    const key = this.key;
    if (this.literal) return this.text ? html`<span>${key}</span>` : html`<slot></slot>`;
    return html`<span>${key && getText(key) || key}</span>`;
  }
}

define("ds-text", Text);

declare global {
  interface HTMLElementTagNameMap {
    "ds-text": Text;
  }
}
