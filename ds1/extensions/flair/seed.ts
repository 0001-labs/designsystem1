export type Random = () => number;

export function seeded(seed: string | number | null | undefined): Random {
  const text = String(seed ?? '').trim();
  if (!text) return Math.random;
  let state = 2166136261;
  for (const letter of text) state = Math.imul(state ^ letter.codePointAt(0)!, 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = <Item>(list: readonly Item[], random: Random): Item => list[Math.floor(random() * list.length)]!;

export const named = <Name extends string>(list: readonly Name[], value: string | null | undefined): Name | undefined =>
  list.includes(value as Name) ? (value as Name) : undefined;
