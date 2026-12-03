import { describe, expect, it } from 'vite-plus/test';
import { FIELD_STEP, LAWS, RULES, SHAPES, TONES, createField, fieldRecipe, generatedRecipe, lawOf, type Recipe } from './field';
import { seeded as seededBy } from './seed';

const seeded = (seed = 1) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const make = (asked: string | Partial<Recipe>, columns: number, rows: number, random: () => number) => createField(fieldRecipe(typeof asked === 'string' ? { type: asked } : asked), columns, rows, random);
const run = (field: ReturnType<typeof createField>, seconds: number) => {
  for (let time = 0; time < seconds; time += FIELD_STEP) field.step();
};
const filled = (field: ReturnType<typeof createField>) => Array.from(field.levels).filter(level => level > 0.5).length;

describe('flair fields', () => {
  it('keeps every type as a preset of parts, each part open to change', () => {
    expect(fieldRecipe({ type: 'tiles' })).toMatchObject({ rule: 'turn', mark: 'arc' });
    expect(fieldRecipe({ type: 'ripple' })).toMatchObject({ rule: 'wave', mark: 'square', shape: 'round' });
    expect(fieldRecipe({ type: 'spin' })).toEqual(fieldRecipe({ type: 'grow' }));
    expect(fieldRecipe({ type: 'life', mark: 'dot', law: 'maze', shape: 'wobbly' })).toEqual({ rule: 'life', mark: 'dot', shape: 'round', law: LAWS.maze });
    expect(lawOf('b36/s23')).toBe('B36/S23');
    expect(lawOf('B9/S')).toBeUndefined();
    const field = make('grow', 0, 0, seeded());
    expect([field.columns, field.rows, field.levels.length]).toEqual([1, 1, 1]);
  });

  it('makes the same piece from the same seed and many pieces from many seeds', () => {
    expect(fieldRecipe({}, seededBy('a'))).toEqual(fieldRecipe({}, seededBy('a')));
    const made = new Set<string>();
    for (let seed = 0; seed < 60; seed++) {
      const recipe = generatedRecipe(seededBy(seed));
      if (recipe.rule === 'turn') expect(['dot', 'ring']).not.toContain(recipe.mark);
      made.add(JSON.stringify(recipe));
    }
    expect(made.size).toBeGreaterThan(40);
    expect(fieldRecipe({ type: 'life' }, seededBy(3))).toEqual(fieldRecipe({ type: 'life' }));
    expect(fieldRecipe({ mark: 'cross' }, seededBy(3)).mark).toBe('cross');
    const first = createField(fieldRecipe({}, seededBy(9)), 12, 6, seededBy(9));
    const again = createField(fieldRecipe({}, seededBy(9)), 12, 6, seededBy(9));
    run(first, 2);
    run(again, 2);
    expect(Array.from(first.levels)).toEqual(Array.from(again.levels));
  });

  it('keeps every level between empty and full and every tone within the palette', () => {
    const laws = Object.values(LAWS);
    for (const rule of RULES) for (const [at, shape] of SHAPES.entries()) {
      const field = make({ rule, shape, law: laws[at % laws.length] }, 24, 10, seeded(5));
      expect(field.turns.length).toBe(240);
      for (let second = 0; second < 12; second++) {
        run(field, 1);
        field.touch(second, second % 10);
        for (const level of field.levels) {
          expect(level).toBeGreaterThanOrEqual(0);
          expect(level).toBeLessThanOrEqual(1.0001);
        }
        for (const tone of field.tones) expect(tone).toBeLessThan(TONES);
      }
    }
  });
});

describe('grow', () => {
  it('fills the whole field from its seeds, then clears it, and starts again', () => {
    const field = make('grow', 24, 10, seeded(2));
    expect(filled(field)).toBe(0);
    let full = 0, empty = 0, last = -1;
    for (let second = 0; second < 40; second += 0.25) {
      run(field, 0.25);
      const now = filled(field);
      if (now === 240 && last !== 240) full++;
      if (now === 0 && last > 0) empty++;
      last = now;
    }
    expect(full).toBeGreaterThanOrEqual(2);
    expect(empty).toBeGreaterThanOrEqual(1);
  });

  it('spreads only to the square beside it, so every colour stays in one piece per seed', () => {
    const field = make('grow', 24, 10, seeded(4));
    run(field, 0.5);
    const taken = filled(field);
    expect(taken).toBeGreaterThan(4);
    expect(taken).toBeLessThan(120);
  });

  it('paints the square under the pointer and the four around it', () => {
    const field = make('grow', 24, 10, seeded(6));
    field.touch(12, 5);
    run(field, 0.3);
    for (const index of [5 * 24 + 12, 5 * 24 + 11, 5 * 24 + 13, 4 * 24 + 12, 6 * 24 + 12]) expect(field.levels[index]).toBeGreaterThan(0.5);
  });
});

describe('shapes', () => {
  it('spreads a bar along its row only', () => {
    const field = make({ rule: 'spread', shape: 'bar' }, 24, 10, seeded(4));
    run(field, 1.5);
    const rows = new Set(Array.from(field.levels).flatMap((level, index) => level > 0.5 ? [Math.floor(index / 24)] : []));
    expect(rows.size).toBeGreaterThan(0);
    expect(rows.size).toBeLessThanOrEqual(4);
    expect(filled(field)).toBeGreaterThan(rows.size * 4);
  });

  it('sends a diamond as far along a diagonal as a ring goes straight', () => {
    const field = make({ rule: 'wave', shape: 'diamond' }, 30, 12, () => 0.5);
    run(field, 3);
    field.touch(4, 6);
    run(field, 0.5);
    expect(field.levels[6 * 30 + 8]!).toBeGreaterThan(0.6);
    expect(field.levels[8 * 30 + 6]!).toBeCloseTo(field.levels[6 * 30 + 8]!, 5);
  });
});

describe('laws', () => {
  it('holds a field still under a law where nothing is born and nothing dies', () => {
    const field = make({ rule: 'life', law: 'B/S012345678' }, 12, 8, seeded(3));
    run(field, 1);
    const before = filled(field);
    expect(before).toBeGreaterThan(0);
    run(field, 2);
    expect(filled(field)).toBe(before);
  });

  it('starts thin where two neighbours are enough to be born', () => {
    const thin = make({ rule: 'life', law: 'seeds' }, 30, 20, seeded(3));
    const full = make({ rule: 'life', law: 'life' }, 30, 20, seeded(3));
    run(thin, 0.1);
    run(full, 0.1);
    expect(filled(thin)).toBeLessThan(600 * 0.1);
    expect(filled(full)).toBeGreaterThan(600 * 0.2);
  });
});

describe('life', () => {
  it('keeps living, seeding itself again when it comes to a stop', () => {
    const field = make('life', 12, 8, () => 0.9);
    run(field, 0.5);
    expect(filled(field)).toBe(0);
    const lively = make('life', 12, 8, seeded(3));
    for (let second = 0; second < 60; second++) {
      run(lively, 1);
      expect(Array.from(lively.levels).some(level => level > 0.1)).toBe(true);
    }
  });

  it('sends a glider off from a touch', () => {
    const field = make('life', 20, 20, () => 0.9);
    field.touch(4, 4);
    run(field, 0.1);
    const start = Array.from(field.levels).filter(level => level > 0.3).length;
    expect(start).toBe(5);
    run(field, 2);
    const alive = Array.from(field.levels).map((level, index) => level > 0.5 ? index : -1).filter(index => index >= 0);
    expect(alive.length).toBe(5);
    expect(Math.min(...alive.map(index => index % 20))).toBeGreaterThan(5);
  });
});

describe('ripple', () => {
  it('sends a ring outwards from a touch and lets it fade', () => {
    const field = make('ripple', 30, 10, () => 0.5);
    run(field, 3);
    field.touch(2, 5);
    run(field, 0.5);
    const ring = field.levels[5 * 30 + 2 + 4]!;
    expect(ring).toBeGreaterThan(0.6);
    expect(field.levels[5 * 30 + 2]!).toBeLessThan(ring);
    run(field, 1);
    expect(field.levels[5 * 30 + 2 + 4]!).toBeLessThan(0.1);
  });
});

describe('tiles', () => {
  it('turns tiles a quarter at a time and rests them on whole turns', () => {
    const field = make('tiles', 16, 8, seeded(8));
    const before = Array.from(field.turns);
    field.touch(8, 4);
    run(field, 0.2);
    expect(Array.from(field.turns).some(turn => turn % 1 !== 0)).toBe(true);
    run(field, 0.3);
    const centre = 4 * 16 + 8;
    expect(field.turns[centre]).toBe((before[centre]! + 1) % 4);
    run(field, 3);
    field.step(0);
    expect(Array.from(field.turns).filter(turn => turn % 1 !== 0).length).toBeLessThan(16 * 8);
    expect(field.levels.every(level => level === 1)).toBe(true);
  });
});
