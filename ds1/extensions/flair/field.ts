import { named, pick, type Random } from './seed';

export const FIELD_TYPES = ['grow', 'life', 'ripple', 'tiles'] as const;
export type FieldType = (typeof FIELD_TYPES)[number];
export const RULES = ['spread', 'life', 'wave', 'turn'] as const;
export type Rule = (typeof RULES)[number];
export const MARKS = ['square', 'dot', 'ring', 'arc', 'slash', 'cross', 'half'] as const;
export type Mark = (typeof MARKS)[number];
export const SHAPES = ['round', 'diamond', 'box', 'bar', 'slant'] as const;
export type Shape = (typeof SHAPES)[number];
export const LAWS = { life: 'B3/S23', highlife: 'B36/S23', maze: 'B3/S12345', seeds: 'B2/S', coral: 'B3/S45678', daynight: 'B3678/S34678', replicator: 'B1357/S1357' } as const;
export type Recipe = { rule: Rule; mark: Mark; shape: Shape; law: string };

export const FIELD_STEP = 1 / 60;
export const TONES = 4;

const GROW_TICK = 1 / 12;
const GROW_CHANCE = 0.4;
const GROW_HOLD = 1.6;
const GROW_PAUSE = 0.6;
const GROW_EASE = 10;
const LIFE_TICK = 0.12;
const LIFE_FILL = 0.3;
const LIFE_SPARSE = 0.04;
const LIFE_STALE = 24;
const LIFE_EASE = 16;
const GLIDER = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]] as const;
const RIPPLE_SPEED = 8;
const RIPPLE_WIDTH = 1.4;
const RIPPLE_LIFE = 2.6;
const RIPPLE_MOST = 8;
const TILE_TURN = 0.45;
const TILE_LAG = 0.07;

const PRESETS: Record<FieldType, Recipe> = {
  grow: { rule: 'spread', mark: 'square', shape: 'round', law: LAWS.life },
  life: { rule: 'life', mark: 'square', shape: 'round', law: LAWS.life },
  ripple: { rule: 'wave', mark: 'square', shape: 'round', law: LAWS.life },
  tiles: { rule: 'turn', mark: 'arc', shape: 'round', law: LAWS.life },
};
const TURNING: readonly Mark[] = ['square', 'arc', 'slash', 'cross', 'half'];
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const NEAR: Record<Shape, readonly (readonly [number, number])[]> = {
  round: SIDES,
  diamond: SIDES,
  box: [...SIDES, [1, 1], [-1, -1], [1, -1], [-1, 1]],
  bar: [[1, 0], [-1, 0]],
  slant: [[1, 1], [-1, -1]],
};
const REACH: Record<Shape, (across: number, down: number) => number> = {
  round: Math.hypot,
  diamond: (across, down) => Math.abs(across) + Math.abs(down),
  box: (across, down) => Math.max(Math.abs(across), Math.abs(down)),
  bar: across => Math.abs(across),
  slant: (across, down) => Math.abs(across + down) * Math.SQRT1_2,
};

export type Field = {
  columns: number;
  rows: number;
  levels: Float32Array;
  tones: Uint8Array;
  turns: Float32Array;
  step(dt?: number): void;
  touch(column: number, row: number): void;
};

export function lawOf(value: string | null | undefined): string | undefined {
  const text = String(value ?? '').trim();
  if (text in LAWS) return LAWS[text as keyof typeof LAWS];
  return /^B[0-8]*\/S[0-8]*$/i.test(text) ? text.toUpperCase() : undefined;
}

export function generatedRecipe(random: Random): Recipe {
  const rule = pick(RULES, random);
  return { rule, mark: pick(rule === 'turn' ? TURNING : MARKS, random), shape: pick(SHAPES, random), law: pick(Object.values(LAWS), random) };
}

export function fieldRecipe(asked: { type?: string | null; rule?: string | null; mark?: string | null; shape?: string | null; law?: string | null }, seed?: Random): Recipe {
  const preset = named(FIELD_TYPES, asked.type);
  const from = preset ? PRESETS[preset] : seed ? generatedRecipe(seed) : PRESETS.grow;
  return { rule: named(RULES, asked.rule) ?? from.rule, mark: named(MARKS, asked.mark) ?? from.mark, shape: named(SHAPES, asked.shape) ?? from.shape, law: lawOf(asked.law) ?? from.law };
}

export function createField(recipe: Recipe, columns: number, rows: number, random: Random = Math.random): Field {
  const across = Math.max(1, Math.floor(columns)), down = Math.max(1, Math.floor(rows));
  const turns = Float32Array.from({ length: across * down }, () => Math.floor(random() * 4));
  return { spread, life, wave, turn }[recipe.rule](across, down, random, recipe, turns);
}

const ease = (levels: Float32Array, goals: ArrayLike<number>, rate: number, dt: number) => {
  const share = 1 - Math.exp(-dt * rate);
  for (let index = 0; index < levels.length; index++) levels[index]! += (goals[index]! - levels[index]!) * share;
};

function spread(columns: number, rows: number, random: Random, recipe: Recipe, turns: Float32Array): Field {
  const size = columns * rows;
  const levels = new Float32Array(size);
  const goals = new Float32Array(size);
  const tones = new Uint8Array(size);
  const claimed = new Int32Array(size);
  const near = NEAR[recipe.shape];
  let current = 0, filling = false, edge: number[] = [], clock = 0, held = 0, brush = 0;
  const take = (index: number, tone: number) => {
    claimed[index] = current;
    goals[index] = filling ? 1 : 0;
    if (filling) tones[index] = tone;
  };
  const begin = () => {
    current++;
    filling = !filling;
    edge = [];
    const seeds = Math.max(2, Math.round(size / 60));
    for (let seed = 0; seed < seeds; seed++) {
      const index = Math.floor(random() * size);
      take(index, seed % TONES);
      edge.push(index);
    }
  };
  const spread = () => {
    const next: number[] = [];
    for (const index of edge) {
      const column = index % columns, row = (index - column) / columns;
      const open: number[] = [];
      for (const [across, down] of near) {
        const x = column + across, y = row + down;
        if (x >= 0 && y >= 0 && x < columns && y < rows && claimed[y * columns + x] !== current) open.push(y * columns + x);
      }
      if (!open.length) continue;
      next.push(index);
      if (random() >= GROW_CHANCE) continue;
      const target = open[Math.floor(random() * open.length)]!;
      take(target, tones[index]!);
      next.push(target);
    }
    edge = next;
  };
  begin();
  return {
    columns, rows, levels, tones, turns,
    step(dt = FIELD_STEP) {
      clock += dt;
      while (clock >= GROW_TICK) {
        clock -= GROW_TICK;
        if (edge.length) spread();
        else if ((held += GROW_TICK) >= (filling ? GROW_HOLD : GROW_PAUSE)) {
          held = 0;
          begin();
        }
      }
      ease(levels, goals, GROW_EASE, dt);
    },
    touch(column, row) {
      if (column < 0 || row < 0 || column >= columns || row >= rows) return;
      brush = (brush + 1) % TONES;
      for (const [across, down] of [[0, 0], ...SIDES] as const) {
        const x = column + across, y = row + down;
        if (x < 0 || y < 0 || x >= columns || y >= rows) continue;
        take(y * columns + x, brush);
        edge.push(y * columns + x);
      }
    },
  };
}

function life(columns: number, rows: number, random: Random, recipe: Recipe, turns: Float32Array): Field {
  const size = columns * rows;
  const levels = new Float32Array(size);
  const tones = new Uint8Array(size);
  const [born = '', stays = ''] = recipe.law.slice(1).split('/S');
  const fill = /[12]/.test(born) ? LIFE_SPARSE : LIFE_FILL;
  let cells = new Uint8Array(size), before = new Uint8Array(size), clock = 0, stale = 0;
  const seed = () => {
    for (let index = 0; index < size; index++) cells[index] = random() < fill ? 1 : 0;
    stale = 0;
  };
  const same = (a: Uint8Array, b: Uint8Array) => a.every((value, index) => value === b[index]);
  const tick = () => {
    const next = new Uint8Array(size);
    let alive = 0;
    for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
      let around = 0;
      for (let down = -1; down <= 1; down++) for (let across = -1; across <= 1; across++) {
        if (across || down) around += cells[((row + down + rows) % rows) * columns + ((column + across + columns) % columns)]!;
      }
      const index = row * columns + column;
      const lives = (cells[index] ? stays : born).includes(String(around));
      next[index] = lives ? 1 : 0;
      tones[index] = lives && !cells[index] ? 1 : 0;
      if (lives) alive++;
    }
    stale = same(next, cells) || same(next, before) ? stale + 1 : 0;
    before = cells;
    cells = next;
    if (!alive || stale > LIFE_STALE) seed();
  };
  seed();
  return {
    columns, rows, levels, tones, turns,
    step(dt = FIELD_STEP) {
      clock += dt;
      while (clock >= LIFE_TICK) {
        clock -= LIFE_TICK;
        tick();
      }
      ease(levels, cells, LIFE_EASE, dt);
    },
    touch(column, row) {
      for (const [across, down] of GLIDER) {
        cells[((row + down + rows) % rows) * columns + ((column + across + columns) % columns)] = 1;
      }
      stale = 0;
    },
  };
}

function wave(columns: number, rows: number, random: Random, recipe: Recipe, turns: Float32Array): Field {
  const size = columns * rows;
  const levels = new Float32Array(size);
  const tones = new Uint8Array(size);
  const reach = REACH[recipe.shape];
  let drops: { column: number; row: number; age: number; tone: number }[] = [], wait = 0, count = 0;
  const drop = (column: number, row: number) => {
    drops.push({ column, row, age: 0, tone: count++ % TONES });
    if (drops.length > RIPPLE_MOST) drops.shift();
  };
  return {
    columns, rows, levels, tones, turns,
    step(dt = FIELD_STEP) {
      for (const each of drops) each.age += dt;
      drops = drops.filter(each => each.age < RIPPLE_LIFE);
      if ((wait -= dt) <= 0 && drops.length < 2) {
        drop(Math.floor(random() * columns), Math.floor(random() * rows));
        wait = 1.4 + random() * 1.6;
      }
      for (let index = 0; index < size; index++) {
        const column = index % columns, row = (index - column) / columns;
        let best = 0;
        for (const each of drops) {
          const from = reach(column - each.column, row - each.row);
          const level = Math.max(0, 1 - Math.abs(from - each.age * RIPPLE_SPEED) / RIPPLE_WIDTH) * (1 - each.age / RIPPLE_LIFE);
          if (level > best) {
            best = level;
            tones[index] = each.tone;
          }
        }
        levels[index] = best;
      }
    },
    touch(column, row) {
      if (column >= 0 && row >= 0 && column < columns && row < rows) drop(column, row);
    },
  };
}

function turn(columns: number, rows: number, random: Random, recipe: Recipe, turns: Float32Array): Field {
  const size = columns * rows;
  const levels = new Float32Array(size).fill(1);
  const tones = new Uint8Array(size);
  const far = REACH[recipe.shape];
  const from = new Uint8Array(size);
  const starts = new Float32Array(size).fill(-1);
  let time = 0, wait = 0.6;
  const sweep = (column: number, row: number, reach: number) => {
    for (let index = 0; index < size; index++) {
      if (starts[index]! >= 0) continue;
      const x = index % columns;
      const away = far(x - column, (index - x) / columns - row);
      if (away > reach) continue;
      from[index] = Math.round(turns[index]!) % 4;
      starts[index] = time + away * TILE_LAG;
    }
  };
  return {
    columns, rows, levels, tones, turns,
    step(dt = FIELD_STEP) {
      time += dt;
      if ((wait -= dt) <= 0) {
        sweep(Math.floor(random() * columns), Math.floor(random() * rows), 3 + random() * 5);
        wait = 1.6 + random() * 1.4;
      }
      for (let index = 0; index < size; index++) {
        if (starts[index]! < 0) continue;
        const part = (time - starts[index]!) / TILE_TURN;
        if (part >= 1) {
          turns[index] = (from[index]! + 1) % 4;
          starts[index] = -1;
        } else if (part > 0) turns[index] = from[index]! + part * part * (3 - 2 * part);
      }
    },
    touch(column, row) {
      sweep(column, row, 2.5);
    },
  };
}
