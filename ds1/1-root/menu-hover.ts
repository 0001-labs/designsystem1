type Point = { x: number; y: number };
type MenuPointer = {
  readonly point: Point | null;
  entered(event: PointerEvent): boolean;
  moved: Set<(point: Point) => void>;
};

const pointers = new WeakMap<Document, MenuPointer>();

export function menuPointer(doc: Document): MenuPointer {
  const existing = pointers.get(doc);
  if (existing) return existing;
  let point: Point | null = null;
  const moved = new Set<(point: Point) => void>();
  const entered = (event: PointerEvent) =>
    (event.pointerType === "mouse" || event.pointerType === "pen") &&
    (!point || point.x !== event.clientX || point.y !== event.clientY);
  const sample = (event: PointerEvent) => {
    if (!entered(event)) return;
    point = { x: event.clientX, y: event.clientY };
    for (const notify of moved) notify(point);
  };
  for (const type of ["pointermove", "pointerdown", "pointerup"] as const) {
    doc.addEventListener(type, sample, { capture: true, passive: true });
  }
  doc.addEventListener("pointerleave", event => {
    if (event.pointerType === "touch") return;
    point = null;
    for (const notify of moved) notify({ x: -Infinity, y: -Infinity });
  });
  const pointer = { get point() { return point; }, entered, moved };
  pointers.set(doc, pointer);
  return pointer;
}

if (typeof document !== "undefined") menuPointer(document);
