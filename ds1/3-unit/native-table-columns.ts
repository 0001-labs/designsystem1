import { render } from 'lit';
import type { ReactiveControllerHost } from 'lit';
import { TableColumns } from './table-columns';
import { getText } from '../1-root/words';

function headings(table: HTMLTableElement): HTMLTableCellElement[] {
  const rows = table.tHead ? Array.from(table.tHead.querySelectorAll<HTMLTableRowElement>(':scope > tr')) : table.rows.length ? [table.rows[0]!] : [];
  const grid: HTMLTableCellElement[][] = [];
  rows.forEach((row, r) => {
    grid[r] ??= []; let column = 0;
    for (const cell of Array.from(row.cells)) {
      while (grid[r]![column]) column++;
      for (let y = r; y < Math.min(rows.length, r + cell.rowSpan); y++) {
        grid[y] ??= [];
        for (let x = column; x < column + cell.colSpan; x++) grid[y]![x] = cell;
      }
      column += cell.colSpan;
    }
  });
  const result = grid.at(-1) ?? [];
  return result.every(cell => cell.colSpan === 1) ? result : [];
}

const words = (cell: HTMLTableCellElement) => cell.querySelector('button, a, [data-column-label]')?.textContent?.trim() || cell.textContent?.trim() || '';

function bind(table: HTMLTableElement, cells: HTMLTableCellElement[], before?: { labels: string[]; widths: number[] }) {
  const labels = cells.map(words);
  const ownViewport = !table.parentElement?.matches('[data-ds-table-viewport], .ds-table-scroll');
  const viewport = ownViewport ? document.createElement('div') : table.parentElement!;
  if (ownViewport) { table.before(viewport); viewport.append(table); }
  viewport.classList.add('ds-table-scroll'); viewport.setAttribute('data-ds-table-viewport', '');
  table.setAttribute('data-ds-column-resize', '');
  let group = table.querySelector<HTMLTableColElement>(':scope > colgroup');
  const ownGroup = !group;
  if (!group) { group = document.createElement('colgroup'); table.prepend(group); }
  const added: HTMLTableColElement[] = [];
  const columns = cells.map((_, index) => {
    let col = group!.children[index] as HTMLTableColElement | undefined;
    if (!col) { col = document.createElement('col'); group!.append(col); added.push(col); }
    return col;
  });
  const own = { layout: table.style.tableLayout, width: table.style.width, columns: columns.map(col => col.style.width) };
  let sized = false;
  const handles: HTMLElement[] = [];
  const host: ReactiveControllerHost & Pick<HTMLElement, 'dispatchEvent'> = {
    addController() {}, removeController() {}, updateComplete: Promise.resolve(true),
    requestUpdate() {
      handles.forEach((handle, index) => {
        const width = Math.round(sizing.widths[index] ?? 0);
        handle.setAttribute('aria-valuenow', String(width));
        handle.setAttribute('aria-valuetext', width ? getText('{width} pixels', { width }) : getText('Automatic width'));
      });
    },
    dispatchEvent: event => table.dispatchEvent(event),
  };
  const sizing = new TableColumns(host, {
    scroller: () => viewport,
    headers: () => cells,
    apply: widths => {
      sized = true;
      table.style.tableLayout = 'fixed';
      table.style.width = `${widths.reduce((sum, width) => sum + width, 0)}px`;
      columns.forEach((col, index) => { col.style.width = `${widths[index]}px`; });
    },
  });
  cells.forEach((cell, index) => {
    const fragment = document.createElement('div');
    const label = labels[index] || `Column ${index + 1}`;
    render(sizing.handle(index, label), fragment);
    const handle = fragment.querySelector<HTMLElement>('.ds-table-column-resize')!;
    handles.push(handle); cell.append(handle);
  });
  if (before?.widths.length && before.labels.length === labels.length && before.labels.every((label, index) => label === labels[index])) sizing.widths = [...before.widths];
  sizing.hostUpdated();
  return {
    cells, labels, widths: () => sizing.widths, intact: () => handles.every((handle, index) => handle.parentElement === cells[index]), update: () => sizing.hostUpdated(),
    disconnect() {
      sizing.hostDisconnected(); handles.forEach(handle => handle.remove());
      table.removeAttribute('data-ds-column-resize');
      if (sized) {
        table.style.tableLayout = own.layout; table.style.width = own.width;
        columns.forEach((col, index) => { col.style.width = own.columns[index]!; });
      }
      if (ownGroup) group!.remove(); else added.forEach(col => col.remove());
      if (ownViewport && !viewport.contains(table)) viewport.remove();
    },
  };
}

export function watchTableColumns(root: ParentNode = document, selector = 'table.ds-table'): () => void {
  const bound = new Map<HTMLTableElement, ReturnType<typeof bind>>();
  let frame = 0;
  const scan = () => {
    frame = 0;
    const present = new Set(root.querySelectorAll<HTMLTableElement>(selector));
    for (const [table, binding] of bound) {
      if (!present.has(table)) { binding.disconnect(); bound.delete(table); }
    }
    for (const table of present) {
      if (table.closest('ds-table')) continue;
      const cells = headings(table), old = bound.get(table);
      if (old && old.intact() && old.cells.length === cells.length && old.cells.every((cell, index) => cell === cells[index])) { old.update(); continue; }
      old?.disconnect(); bound.delete(table);
      if (cells.length) bound.set(table, bind(table, cells, old && { labels: old.labels, widths: old.widths() }));
    }
  };
  const observer = new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(scan); });
  scan(); observer.observe(root, {childList: true, subtree: true});
  return () => {
    observer.disconnect(); cancelAnimationFrame(frame);
    for (const binding of bound.values()) binding.disconnect();
    bound.clear();
  };
}
