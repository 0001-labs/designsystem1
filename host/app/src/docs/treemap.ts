export interface Tile<T> { x: number; y: number; w: number; h: number; depth: number; name: string; value: number; item?: T }

interface Node<T> { name: string; value: number; children?: Node<T>[]; item?: T; x0: number; y0: number; x1: number; y1: number }

const RATIO = 1.4;
const GAP = 0.5;
const top = (depth: number) => depth === 1 ? 20 : depth === 2 ? 16 : 0;

function squarify<T>(nodes: Node<T>[], total: number, x0: number, y0: number, x1: number, y1: number) {
  let start = 0, end = 0, value = total;
  while (start < nodes.length) {
    const dx = x1 - x0, dy = y1 - y0;
    let sum = 0;
    do sum = nodes[end++]!.value; while (!sum && end < nodes.length);
    let min = sum, max = sum;
    const alpha = Math.max(dy / dx, dx / dy) / (value * RATIO);
    let worst = Math.max(max / (sum * sum * alpha), (sum * sum * alpha) / min);
    for (; end < nodes.length; end++) {
      const next = nodes[end]!.value;
      const tried = sum + next, beta = tried * tried * alpha;
      const ratio = Math.max(Math.max(max, next) / beta, beta / Math.min(min, next));
      if (ratio > worst) break;
      sum = tried; min = Math.min(min, next); max = Math.max(max, next); worst = ratio;
    }
    const row = nodes.slice(start, end);
    if (dx < dy) {
      const bottom = value ? y0 + (dy * sum) / value : y1, scale = sum && (x1 - x0) / sum;
      let x = x0;
      for (const node of row) { node.y0 = y0; node.y1 = bottom; node.x0 = x; node.x1 = x += node.value * scale; }
      y0 = bottom;
    } else {
      const right = value ? x0 + (dx * sum) / value : x1, scale = sum && (y1 - y0) / sum;
      let y = y0;
      for (const node of row) { node.x0 = x0; node.x1 = right; node.y0 = y; node.y1 = y += node.value * scale; }
      x0 = right;
    }
    value -= sum; start = end;
  }
}

function place<T>(node: Node<T>, depth: number, inset: number, tiles: Tile<T>[]) {
  let x0 = node.x0 + inset, y0 = node.y0 + inset, x1 = node.x1 - inset, y1 = node.y1 - inset;
  if (x1 < x0) x0 = x1 = (x0 + x1) / 2;
  if (y1 < y0) y0 = y1 = (y0 + y1) / 2;
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  if (depth && x1 > x0 && y1 > y0) tiles.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, depth, name: node.name, value: node.value, item: node.item });
  if (!node.children) return;
  const edge = 1 - GAP;
  x0 += edge; x1 -= edge; y1 -= edge; y0 += top(depth) - GAP;
  if (x1 < x0) x0 = x1 = (x0 + x1) / 2;
  if (y1 < y0) y0 = y1 = (y0 + y1) / 2;
  squarify(node.children, node.value, x0, y0, x1, y1);
  for (const child of node.children) place(child, depth + 1, GAP, tiles);
}

export function treemap<T>(items: readonly T[], path: (item: T) => string[], value: (item: T) => number, width: number, height: number): Tile<T>[] {
  const root: Node<T> = { name: '', value: 0, children: [], x0: 0, y0: 0, x1: width, y1: height };
  for (const item of items) {
    let node = root;
    const names = path(item);
    names.forEach((name, index) => {
      const last = index === names.length - 1;
      let next = last ? undefined : node.children!.find(child => child.name === name && child.children);
      if (!next) { next = { name, x0: 0, y0: 0, x1: 0, y1: 0, ...(last ? { item, value: value(item) } : { value: 0, children: [] }) }; node.children!.push(next); }
      node = next;
    });
  }
  const weigh = (node: Node<T>): number => node.children ? node.value = node.children.reduce((sum, child) => sum + weigh(child), 0) : node.value;
  weigh(root);
  const sort = (node: Node<T>) => { node.children?.sort((a, b) => b.value - a.value).forEach(sort); };
  sort(root);
  const tiles: Tile<T>[] = [];
  if (width > 0 && height > 0 && root.value > 0) place(root, 0, 0, tiles);
  return tiles;
}
