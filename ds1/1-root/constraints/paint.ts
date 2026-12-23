export type RGBA = [number, number, number, number];
export const clear: RGBA = [0, 0, 0, 0];
export const TEXT_CONTRAST_MINIMUM = 4.5;
export const contrastRatio = (a: RGBA, b: RGBA) => {
  const luminance = (c: RGBA) => c.slice(0, 3).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high! + .05) / (low! + .05);
};
export function composite(top: RGBA, bottom: RGBA): RGBA {
  const alpha = top[3] + bottom[3] * (1 - top[3]);
  return alpha ? [...[0, 1, 2].map(i => (top[i]! * top[3] + bottom[i]! * bottom[3] * (1 - top[3])) / alpha), alpha] as RGBA : [...clear];
}
export function paintedParent(e: Element): Element | null {
  return e.assignedSlot ?? e.parentElement ?? (e.getRootNode() as ShadowRoot).host ?? null;
}

export function watchPaint(host: HTMLElement, resolve: () => void) {
  const doc = host.ownerDocument, view = doc.defaultView;
  if (!view) return;
  let frame = 0;
  const queue = () => {
    if (frame || !doc.defaultView) return;
    frame = view.requestAnimationFrame(() => {
      frame = 0;
      if (host.isConnected && doc.defaultView) resolve();
    });
  };
  const observer = new view.MutationObserver(queue);
  for (let node: Element | null = host; node; node = paintedParent(node)) {
    observer.observe(node, { attributes: true, attributeFilter: ["class", "style", "data-theme", "theme"] });
  }
  view.addEventListener("load", queue, true);
  return () => {
    observer.disconnect();
    doc.defaultView?.cancelAnimationFrame(frame);
    doc.defaultView?.removeEventListener("load", queue, true);
  };
}

type ColorReader = (value: string) => RGBA | null;
const readers = new WeakMap<Document, ColorReader>();

export function colorReader(document: Document): ColorReader {
  const known = readers.get(document);
  if (known) return known;
  const cache = new Map<string, RGBA | null>();
  let context: CanvasRenderingContext2D | null | undefined;
  const read: ColorReader = value => {
    if (cache.has(value)) return cache.get(value)!;
    let color: RGBA | null = null;
    if (value === 'transparent') color = [...clear];
    const rgb = /^rgba?\(([^)]+)\)$/.exec(value);
    if (rgb) {
      const parts = rgb[1]!.split(/[\s,/]+/).filter(Boolean);
      if (parts.length >= 3) color = [...parts.slice(0, 3).map(v => parseFloat(v) / (v.endsWith('%') ? 100 : 255)), parts[3] ? parseFloat(parts[3]) / (parts[3].endsWith('%') ? 100 : 1) : 1] as RGBA;
    } else if (value && document.defaultView?.CSS.supports('color', value)) {
      context ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      if (context) {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = value;
        context.fillRect(0, 0, 1, 1);
        color = Array.from(context.getImageData(0, 0, 1, 1).data, v => v / 255) as RGBA;
      }
    }
    if (!/^[a-z]+$/i.test(value)) cache.set(value, color);
    return color;
  };
  readers.set(document, read);
  return read;
}
