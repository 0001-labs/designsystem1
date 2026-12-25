import { currencyDigits, formatDate, localeTag, numberFormatter } from "../../1-root/i18n";
import { SheetError, clean, type SheetResult, type SheetValue } from "./formula";

export type SheetFormat = "text" | "number" | "money" | "percent" | "date";
export type SheetNegative = "minus" | "parentheses";
export interface CellFormat { format: SheetFormat; places?: number; currency?: string; negative?: SheetNegative; decimals?: number }
export interface CellText { text: string; after: string }

const separators = new Map<string, string>();
function decimalMark(): string {
  const locale = localeTag();
  let mark = separators.get(locale);
  if (!mark) {
    mark = numberFormatter({}).formatToParts(1.5).find(part => part.type === "decimal")?.value ?? ".";
    separators.set(locale, mark);
  }
  return mark;
}

const digits = new Map<string, number>();
export function placesOf({ format, places, currency }: CellFormat): number | undefined {
  if (places !== undefined || format !== "money" || !currency) return places;
  if (!digits.has(currency)) digits.set(currency, currencyDigits(currency));
  return digits.get(currency);
}
const plain = (text: string): CellText => ({ text, after: "" });
const decimalText = (value: number) => String(value) as unknown as number;

export function cellText(value: SheetResult, how: CellFormat): CellText {
  if (value instanceof SheetError) return plain(value.code);
  if (value === null || value === "") return plain("");
  if (typeof value === "boolean") return plain(String(value).toUpperCase());
  if (typeof value === "string") return plain(how.format === "date" && /^\d{4}-\d{2}-\d{2}/.test(value) ? formatDate(value) : value);
  const places = placesOf(how), percent = how.format === "percent";
  const brackets = how.negative === "parentheses" && value < 0;
  const written = numberFormatter({
    style: percent ? "percent" : "decimal",
    minimumFractionDigits: places ?? 0,
    maximumFractionDigits: places ?? (percent ? 1 : 10),
  }).format(decimalText(brackets ? Math.abs(value) : value));
  const text = /[1-9]/.test(written) ? written.replace("-", "−") : written.replace("-", "");
  const mark = decimalMark();
  const missing = percent || how.decimals === undefined ? 0 : how.decimals - (places ?? (written.split(mark)[1]?.length ?? 0));
  const room = missing > 0 ? (missing === how.decimals ? mark : "") + "0".repeat(missing) : "";
  return { text: brackets ? "(" + text + ")" : text, after: room + (how.negative === "parentheses" && !brackets ? ")" : "") };
}

export function editText(value: SheetValue, format: SheetFormat): string {
  if (value === null) return "";
  if (typeof value === "boolean") return String(value).toUpperCase();
  if (typeof value === "string") return value;
  const percent = format === "percent";
  const written = numberFormatter({ language: "en", useGrouping: false, maximumFractionDigits: 20 }).format(decimalText(percent ? clean(value * 100) : value)).replace(".", decimalMark());
  return percent ? written + "%" : written;
}

export function readNumber(text: string): { value: number; percent: boolean } | null {
  const decimal = decimalMark();
  let source = text.trim().replace(/[\s'’]/g, "").replace(/[−–]/g, "-");
  const brackets = /^\((.*)\)$/.exec(source);
  if (brackets) source = "-" + brackets[1];
  source = source.replace(/^([-+]?)(?:\p{Sc}|[A-Z]{3})/u, "$1").replace(/(?:\p{Sc}|[A-Z]{3}|kr\.?)$/u, "");
  const percent = source.endsWith("%");
  if (percent) source = source.slice(0, -1);
  const scale = /\d([kKmM])$/.exec(source)?.[1]?.toLowerCase();
  if (scale) source = source.slice(0, -1);
  const comma = source.lastIndexOf(","), point = source.lastIndexOf(".");
  let mark = decimal;
  if (comma >= 0 && point >= 0) mark = comma > point ? "," : ".";
  else {
    const only = comma >= 0 ? "," : point >= 0 ? "." : "";
    const grouped = only === "," ? /^[-+]?\d{1,3}(?:,\d{3})+$/ : /^[-+]?\d{1,3}(?:\.\d{3})+$/;
    if (only && only !== decimal && !grouped.test(source)) mark = only;
  }
  source = source.replaceAll(mark === "," ? "." : ",", "").replace(mark, ".");
  if (!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/.test(source)) return null;
  const value = clean(Number(source + (scale === "k" ? "e3" : scale === "m" ? "e6" : "")) / (percent ? 100 : 1));
  return Number.isFinite(value) ? { value, percent } : null;
}

export function readInput(text: string, format: SheetFormat): SheetValue {
  const trimmed = text.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("=") && trimmed.length > 1) return trimmed;
  if (format === "text" || format === "date") return trimmed;
  if (/^(true|false)$/i.test(trimmed)) return /^true$/i.test(trimmed);
  const read = readNumber(trimmed);
  if (!read) return trimmed;
  return format === "percent" && !read.percent ? clean(read.value / 100) : read.value;
}

export function readTable(text: string): string[][] {
  const rows: string[][] = [[]];
  const source = text.replace(/\r\n?/g, "\n").replace(/\n$/, "");
  let cell = "", quoted = false;
  for (let at = 0; at < source.length; at++) {
    const letter = source[at]!;
    if (quoted) {
      if (letter !== '"') cell += letter;
      else if (source[at + 1] === '"') { cell += '"'; at++; }
      else quoted = false;
    } else if (letter === '"' && !cell) quoted = true;
    else if (letter === "\t" || letter === "\n") {
      rows[rows.length - 1]!.push(cell);
      cell = "";
      if (letter === "\n") rows.push([]);
    } else cell += letter;
  }
  rows[rows.length - 1]!.push(cell);
  return rows;
}

const quote = (cell: string) => (/[\t\n"]/.test(cell) ? '"' + cell.replaceAll('"', '""') + '"' : cell);
export const writeTable = (rows: readonly (readonly string[])[]): string => rows.map(row => row.map(quote).join("\t")).join("\n");
