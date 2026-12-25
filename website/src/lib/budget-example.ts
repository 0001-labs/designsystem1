import type { Sheet, SheetColumn, SheetNote, SheetRow, SheetSuggestion } from "../../../ds1/3-unit/ds-sheet";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const keys = MONTHS.map(month => month.toLowerCase());
const letter = (month: number) => String.fromCharCode(66 + month);

const columns: SheetColumn[] = [
  { key: "line", label: "Line" },
  ...MONTHS.map((label, index) => ({ key: keys[index]!, label, format: "money" as const, places: 0, rollup: "sum" as const })),
  { key: "year", label: "Year", format: "money", places: 0, formula: "=SUM([jan]:[dec])" },
  { key: "budget", label: "Budget", format: "money", places: 0, rollup: "sum" },
  { key: "left", label: "Left", format: "money", places: 0, formula: "=[budget]-[year]" },
  { key: "used", label: "Used", format: "percent", places: 0, formula: "=IF([budget]=0,0,[year]/[budget])" },
];

const spread = (values: readonly (string | number)[]) => Object.fromEntries(values.map((value, month) => [keys[month]!, value]));
const steady = (row: number, first: number, change: Record<number, string> = {}) => spread(MONTHS.map((_, month) => (month ? "=" + letter(month - 1) + row + (change[month] ?? "") : first)));
const line = (id: string, label: string, parent: string | undefined, budget: number | undefined, cells: SheetRow["cells"] = {}, more: Partial<SheetRow> = {}): SheetRow => ({ id, parent, cells: { line: label, ...cells, ...(budget === undefined ? {} : { budget }) }, ...more });

const rows: SheetRow[] = [
  line("income", "Income", undefined, undefined),
  line("members", "Memberships", "income", 648000, spread([48200, 48900, 49700, 50600, 51800, 52300, 52900, 53100, 54800, 55900, 56700, 57200])),
  line("projects", "Projects", "income", 410000, spread([31000, 28500, 36200, 30800, 33900, 41200, 22400, 18600, 38700, 42100, 39800, 34500])),
  line("courses", "Courses", "income", 72000, spread([0, 7400, 7400, 9200, 9200, 0, 0, 5600, 9800, 9800, 8400, 4200])),
  line("costs", "Costs", undefined, undefined),
  line("people", "People", "costs", undefined),
  line("salaries", "Salaries", "people", 548000, steady(7, 44800, { 6: "*1.03" })),
  line("pension", "Pension", "people", 66000, { ...spread(MONTHS.map((_, month) => "=" + letter(month) + "7*12%")), oct: 5210 }),
  line("freelance", "Freelancers", "people", 84000, spread([6400, 5200, 9100, 7300, 6800, 8900, 3100, 2400, 7700, 9600, 8800, 6200])),
  line("premises", "Premises", "costs", undefined),
  line("rent", "Rent", "premises", 105600, steady(11, 8800)),
  line("power", "Power", "premises", 19000, { ...spread([2150, 2080, 1840, 1420, 1100, 940, 890, 910, 1080, 1530]) }),
  line("insurance", "Insurance", "premises", 7200, steady(13, 600)),
  line("running", "Running costs", "costs", undefined),
  line("software", "Software", "running", 31000, steady(15, 2420, { 3: "+180" }), { currency: "GBP" }),
  line("travel", "Travel", "running", 26000, spread([900, 2300, 3100, 1800, 2600, 1400, 0, 700, 3900, 4200, 2100, 800])),
  line("training", "Training", "running", 12000, spread([0, 0, 2400, 0, 0, 1800, 0, 0, 3600, 0, 1900, 0])),
  line("marketing", "Marketing", "running", 40000, spread([2800, 2800, 4100, 3600, 3200, 2900, 1500, 1500, 5200, 4800, 4300, 2600])),
  line("result", "Result", undefined, undefined, { ...spread(MONTHS.map((_, month) => "=" + letter(month) + "1-" + letter(month) + "5")), budget: "=O1-O5" }, { summary: true }),
];

const suggestions: SheetSuggestion[] = [
  { id: "power", by: "Assistant", note: "October rose as it did last winter", changes: [{ row: "power", column: "nov", value: 1890, before: null }, { row: "power", column: "dec", value: 2140, before: null }] },
  { id: "freelance", by: "Assistant", note: "The December booking was cancelled", changes: [{ row: "freelance", column: "dec", value: 4700, before: 6200 }] },
];
const notes: SheetNote[] = [{ row: "salaries", column: "jul", by: "Mara", text: "The yearly rise starts in July" }];
export const BUDGET = { currency: "EUR", rates: { GBP: 1.16 }, columns, rows, suggestions, notes };

const SUPPLIERS = [["North Print", "Print", "EUR", 0.21], ["Harbour Rail", "Travel", "GBP", 0], ["Linen House", "Materials", "EUR", 0.21], ["Kita Paper", "Materials", "JPY", 0.1], ["Orchard Hosting", "Software", "EUR", 0.21], ["Tide Couriers", "Freight", "DKK", 0.25], ["Quarry Foods", "Events", "EUR", 0.09], ["Signal Tools", "Software", "GBP", 0.2]] as const;
const SCALE: Record<string, number> = { EUR: 1, GBP: 1, JPY: 160, DKK: 7 };
let seed = 11;
const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const spending: SheetRow[] = Array.from({ length: 96 }, (_, index) => {
  const [supplier, category, currency, vat] = SUPPLIERS[Math.floor(next() * SUPPLIERS.length)]!;
  const amount = (40 + next() * 1900) * SCALE[currency]!;
  return { id: "P" + (index + 1), currency, cells: { date: "2026-" + String(1 + Math.floor(index / 8)).padStart(2, "0") + "-" + String(1 + (index % 8) * 3).padStart(2, "0"), supplier, category, amount: currency === "JPY" ? Math.round(amount) : Math.round(amount * 100) / 100, vat } };
});
export const SPENDING = {
  currency: "EUR",
  rates: { GBP: 1.16, JPY: 0.0061, DKK: 0.134 },
  groupBy: "category",
  columns: [
    { key: "supplier", label: "Supplier" },
    { key: "category", label: "Category" },
    { key: "date", label: "Date", format: "date" },
    { key: "amount", label: "Amount", format: "money", total: "sum" },
    { key: "vat", label: "VAT", format: "percent", places: 0 },
    { key: "net", label: "Net", format: "money", formula: "=ROUND([amount]/(1+[vat]),2)", total: "sum" },
  ] satisfies SheetColumn[],
  rows: spending,
};

const written = (name: string, value: unknown) => "sheet." + name + " = " + JSON.stringify(value, null, 2) + ";";
const script = (data: Record<string, unknown>) => ["const sheet = document.querySelector('ds-sheet');", ...Object.entries(data).map(([name, value]) => written(name, value))].join("\n");

export const SHEET_EXAMPLES = {
  "sheet-budget": {
    title: "A year's budget",
    hint: "Type in a cell, or start with = for a formula. Shaded cells carry a suggestion: select one to see what it would change, then accept or dismiss it.",
    html: '<ds-sheet label="Budget for the year" bar checks style="--ds-sheet-height: calc(23 * 20px * var(--ds-sf, 1))"></ds-sheet>',
    height: 620,
    script: script(BUDGET),
  },
  "sheet-spending": {
    title: "Spending in four currencies",
    hint: "Filter with words, >1000 or 10..20. The total follows the filter and converts every amount to euros.",
    html: '<ds-sheet label="Spending" filterable readonly style="--ds-sheet-height: calc(20 * 20px * var(--ds-sf, 1))"></ds-sheet>',
    height: 520,
    script: script({ ...SPENDING, rows: spending.slice(0, 6) }),
  },
};

export function fillSheet(sheet: Sheet, example: string | undefined) {
  Object.assign(sheet, example === "sheet-spending" ? SPENDING : BUDGET);
}
