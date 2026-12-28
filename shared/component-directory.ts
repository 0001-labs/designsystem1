export type Family = 'Text' | 'Color' | 'Input' | 'Button' | 'Menu' | 'Media' | 'List' | 'Navigation' | 'Data' | 'Status' | 'View' | 'Being replaced';
export interface ComponentRecord { family: Family; name: string; layer: 1 | 2 | 3 | 4; href: string; html: string; tag?: string }
export type DirectoryEntry = { name: string; href: string; tag?: string };
export type DirectoryLayer = {
  number: number;
  name: string;
  color: string;
  summary: string;
  entries: DirectoryEntry[];
};

export const COMPONENTS: ComponentRecord[] = [
  { family: 'Text', name: 'Interface text', layer: 2, href: '/2-core/text/', html: 'span', tag: 'ds-text' },
  { family: 'Text', name: 'Text styles', layer: 2, href: '/2-core/text/#long-form-writing', html: 'article' },
  { family: 'Text', name: 'Text links', layer: 2, href: '/2-core/text/#links', html: 'a' },
  { family: 'Text', name: 'Text tag', layer: 2, href: '/2-core/tag/', html: 'span', tag: 'ds-tag' },
  { family: 'Color', name: 'Color palette', layer: 1, href: '/colours/', html: ':root' },
  { family: 'Color', name: 'Color swatch', layer: 2, href: '/2-core/swatch/', html: 'span', tag: 'ds-swatch' },
  { family: 'Input', name: 'Text input', layer: 2, href: '/2-core/input/', html: 'input', tag: 'ds-input' },
  { family: 'Input', name: 'Multiline text input', layer: 2, href: '/2-core/input/#multiline', html: 'textarea', tag: 'ds-input' },
  { family: 'Input', name: 'Number input', layer: 2, href: '/2-core/number/', html: 'input', tag: 'ds-number' },
  { family: 'Input', name: 'Date picker', layer: 3, href: '/3-unit/date-picker/', html: 'input', tag: 'ds-calendar' },
  { family: 'Input', name: 'Color input', layer: 2, href: '/2-core/color/', html: 'input', tag: 'ds-color' },
  { family: 'Input', name: 'File picker', layer: 2, href: '/2-core/file-picker/', html: 'input', tag: 'ds-file-picker' },
  { family: 'Input', name: 'Slider input', layer: 2, href: '/2-core/input/#slider', html: 'input' },
  { family: 'Input', name: 'Checkbox', layer: 2, href: '/2-core/checkbox/', html: 'input', tag: 'ds-checkbox' },
  { family: 'Input', name: 'Radio button', layer: 2, href: '/2-core/radio/', html: 'input', tag: 'ds-radio' },
  { family: 'Input', name: 'Switch', layer: 2, href: '/2-core/switch/', html: 'button', tag: 'ds-switch' },
  { family: 'Input', name: 'Select field', layer: 3, href: '/3-unit/select/', html: 'select', tag: 'ds-select' },
  { family: 'Input', name: 'Token input', layer: 3, href: '/extensions/applike/token-field/', html: 'input', tag: 'ds-token-field' },
  { family: 'Input', name: 'Message composer', layer: 2, href: '/extensions/applike/composer/', html: 'textarea', tag: 'ds-composer' },
  { family: 'Button', name: 'Standard button', layer: 2, href: '/2-core/button/', html: 'button', tag: 'ds-button' },
  { family: 'Button', name: 'Icon button', layer: 2, href: '/2-core/button/#words-and-an-icon', html: 'button', tag: 'ds-button' },
  { family: 'Button', name: 'Split button', layer: 2, href: '/2-core/button/#split-mode', html: 'button', tag: 'ds-button' },
  { family: 'Button', name: 'Cycle button', layer: 2, href: '/2-core/cycle/', html: 'button', tag: 'ds-cycle' },
  { family: 'Menu', name: 'Action menu', layer: 3, href: '/3-unit/menu/', html: 'menu', tag: 'ds-menu' },
  { family: 'Menu', name: 'Context menu', layer: 3, href: '/3-unit/context/', html: 'menu', tag: 'ds-context' },
  { family: 'Media', name: 'Icon', layer: 2, href: '/2-core/icon/', html: 'svg', tag: 'ds-icon' },
  { family: 'Media', name: 'Avatar', layer: 2, href: '/2-core/avatar/', html: 'img', tag: 'ds-avatar' },
  { family: 'Media', name: 'Avatar group', layer: 3, href: '/3-unit/avatar-group/', html: 'ul', tag: 'ds-avatar-group' },
  { family: 'Media', name: 'Content carousel', layer: 3, href: '/3-unit/carousel/', html: 'ul', tag: 'ds-carousel' },
  { family: 'List', name: 'List', layer: 3, href: '/3-unit/list/', html: 'ul', tag: 'ds-list' },
  { family: 'List', name: 'List row', layer: 3, href: '/3-unit/row/', html: 'li', tag: 'ds-row' },
  { family: 'List', name: 'Accordion', layer: 3, href: '/3-unit/accordion/', html: 'details', tag: 'ds-accordion' },
  { family: 'Navigation', name: 'Navigation sidebar', layer: 3, href: '/3-unit/sidebar/', html: 'nav', tag: 'ds-sidebar' },
  { family: 'Navigation', name: 'Navigation tabs', layer: 3, href: '/3-unit/tabs/', html: 'nav', tag: 'ds-tabs' },
  { family: 'Navigation', name: 'Table of contents', layer: 3, href: '/3-unit/table-of-contents/', html: 'nav', tag: 'ds-table-of-contents' },
  { family: 'Navigation', name: 'App switcher', layer: 4, href: '/4-page/app-switch/', html: 'nav', tag: 'ds-app-switch' },
  { family: 'Data', name: 'Data table', layer: 3, href: '/3-unit/table/', html: 'table', tag: 'ds-table' },
  { family: 'Data', name: 'Spreadsheet', layer: 3, href: '/3-unit/sheet/', html: 'table', tag: 'ds-sheet' },
  { family: 'Data', name: 'Statistic', layer: 3, href: '/3-unit/stat/', html: 'data', tag: 'ds-stat' },
  { family: 'Data', name: 'Calendar', layer: 3, href: '/3-unit/calendar/', html: 'table', tag: 'ds-calendar' },
  { family: 'Data', name: 'Chart', layer: 2, href: '/2-core/chart/', html: 'svg', tag: 'ds-chart' },
  { family: 'Status', name: 'Message', layer: 2, href: '/2-core/message/', html: 'output', tag: 'ds-message' },
  { family: 'Status', name: 'Loading indicator', layer: 2, href: '/2-core/loading/', html: 'output', tag: 'ds-loading' },
  { family: 'Status', name: 'Progress indicator', layer: 2, href: '/2-core/progress/', html: 'progress', tag: 'ds-progress' },
  { family: 'Status', name: 'Empty state', layer: 2, href: '/2-core/empty/', html: 'p', tag: 'ds-empty' },
  { family: 'Status', name: 'Tooltip', layer: 2, href: '/2-core/tooltip/', html: 'span', tag: 'ds-tooltip' },
  { family: 'View', name: 'App frame', layer: 4, href: '/4-page/app/', html: 'body', tag: 'ds-app' },
  { family: 'View', name: 'View layout', layer: 4, href: '/4-page/page/', html: 'main', tag: 'ds-view' },
  { family: 'View', name: 'Header', layer: 4, href: '/4-page/header/', html: 'header', tag: 'ds-header' },
  { family: 'View', name: 'Footer', layer: 4, href: '/4-page/footer/', html: 'footer', tag: 'ds-footer' },
  { family: 'View', name: 'Spacing handle', layer: 2, href: '/2-core/spacing-handle/', html: 'button', tag: 'ds-spacing-handle' },
  { family: 'View', name: 'Overlay', layer: 4, href: '/4-page/overlay/', html: 'dialog', tag: 'ds-overlay' },
  { family: 'Being replaced', name: 'Card', layer: 2, href: '/2-core/card/', html: 'section', tag: 'ds-card' },
  { family: 'Being replaced', name: 'Bento', layer: 3, href: '/3-unit/bento/', html: 'ul', tag: 'ds-bento' },
  { family: 'Being replaced', name: 'Gap', layer: 2, href: '/extensions/applike/gap/', html: 'div', tag: 'ds-gap' },
  { family: 'Being replaced', name: 'Container', layer: 4, href: '/extensions/applike/container/', html: 'main', tag: 'ds-container' },
  { family: 'Being replaced', name: 'Badge', layer: 2, href: '/extensions/applike/badge/', html: 'span', tag: 'ds-badge' },
  { family: 'Being replaced', name: 'Image', layer: 2, href: '/extensions/applike/image/', html: 'img', tag: 'ds-image' },
  { family: 'Being replaced', name: 'Form', layer: 3, href: '/extensions/applike/form/', html: 'form', tag: 'ds-form' },
  { family: 'Being replaced', name: 'Grid', layer: 4, href: '/extensions/applike/grid/', html: 'div', tag: 'ds-grid' },
  { family: 'Being replaced', name: 'Panel', layer: 4, href: '/extensions/applike/panel/', html: 'aside', tag: 'ds-panel' },
];

export const hasOwnGuide = (record: { href: string }) => !record.href.includes('#');
export const FAMILIES = [...new Set(COMPONENTS.map(record => record.family))].map(name => ({ name, components: COMPONENTS.filter(record => record.family === name) }));

const ROOT: DirectoryEntry[] = [
  { name: 'Constraints', href: '/1-root/constraints/' },
  { name: 'Styling', href: '/1-root/styling/', tag: 'one.css' },
  { name: 'Fonts', href: '/1-root/fonts/', tag: 'fonts' },
  { name: 'Languages', href: '/1-root/languages/' },
  { name: 'Formatting', href: '/1-root/formatting/' },
  { name: 'Theming', href: '/1-root/theming/' },
  { name: 'Material', href: '/1-root/material/', tag: 'material.css' },
  { name: 'Shape', href: '/1-root/shape/' },
  { name: 'Device', href: '/1-root/device/' },
  { name: 'Preferences', href: '/1-root/preferences/' },
];

const layer = (number: 1 | 2 | 3 | 4, name: string, color: string, summary: string, first: DirectoryEntry[] = []): DirectoryLayer => ({
  number, name, color, summary,
  entries: [...first, ...COMPONENTS.filter(record => record.layer === number && hasOwnGuide(record)).map(({ name, href, tag }) => ({ name, href, ...tag && { tag } }))],
});

export const ALL_LAYERS: DirectoryLayer[] = [
  layer(1, 'Root', 'yellow', 'Shared styling, language, formatting, appearance and preferences.', ROOT),
  layer(2, 'Core', 'light-green', 'One piece each: a button, a text, an icon.'),
  layer(3, 'Unit', 'light-blue', 'Core pieces put together: a row, a list.'),
  layer(4, 'View', 'pink', 'Where units stand on the grid.'),
];

export const LAYERS: DirectoryLayer[] = ALL_LAYERS.map(each => ({
  ...each, entries: each.entries.filter(entry => !COMPONENTS.some(record => record.href === entry.href && record.family === 'Being replaced')),
}));
