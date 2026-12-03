import { describe, expect, it } from 'vite-plus/test';
import {
  DRIVES, MOVES, PILE_CALM_STEPS, STEP, drivePart, flairRecipe, kick, lettersOf, partsOf, pileBody, pileCalm, pileStep, poseOf, ranksOf, springsFor, toss, transformOf,
  type Moment, type Part, type Pen, type Springs,
} from './motion';
import { seeded as seededBy } from './seed';

const lehmer = (seed = 1) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const EM = 80;

describe('flair letters', () => {
  it('splits words into whole letters, keeping joined marks and emoji together', () => {
    expect(lettersOf('  Good   day ')).toEqual([['G', 'o', 'o', 'd'], ['d', 'a', 'y']]);
    expect(lettersOf('é 👩‍👧')).toEqual([['é'], ['👩‍👧']]);
    expect(lettersOf('')).toEqual([]);
  });
});

describe('recipes', () => {
  it('reads parts as a drive and a move, leaving out what it does not know', () => {
    expect(partsOf('enter fall, point hop, spin wobble, wave')).toEqual([{ drive: 'enter', move: 'fall' }, { drive: 'point', move: 'hop' }]);
    expect(partsOf(null)).toEqual([]);
  });

  it('keeps every type as a preset of parts, with drop for an unknown one', () => {
    expect(flairRecipe({ type: 'drop' })).toEqual({ parts: [{ drive: 'enter', move: 'fall' }, { drive: 'touch', move: 'hop' }], order: 'along' });
    expect(flairRecipe({ type: 'squash' }).parts).toEqual([{ drive: 'point', move: 'squash' }]);
    expect(flairRecipe({ type: 'wave' }).parts).toEqual([{ drive: 'wave', move: 'stretch' }]);
    expect(flairRecipe({ type: 'pile', motion: 'wave sway' }).parts).toBe('pile');
    expect(flairRecipe({ type: 'spin' })).toEqual(flairRecipe({ type: 'drop' }));
    expect(flairRecipe({ type: 'drop', motion: 'wave sway', order: 'back' })).toEqual({ parts: [{ drive: 'wave', move: 'sway' }], order: 'back' });
  });

  it('makes the same piece from the same seed and many pieces from many seeds', () => {
    expect(flairRecipe({}, seededBy('a'))).toEqual(flairRecipe({}, seededBy('a')));
    const made = new Set<string>();
    for (let seed = 0; seed < 40; seed++) {
      const recipe = flairRecipe({}, seededBy(seed));
      const parts = recipe.parts as Part[];
      expect(parts.length).toBe(2);
      expect(parts[0]!.move).not.toBe(parts[1]!.move);
      expect(['point', 'touch']).toContain(parts[1]!.drive);
      made.add(JSON.stringify(recipe));
    }
    expect(made.size).toBeGreaterThan(20);
    expect(flairRecipe({ type: 'wave' }, seededBy(3))).toEqual(flairRecipe({ type: 'wave' }));
  });

  it('orders the letters along, back, out from the middle, in from the ends or mixed', () => {
    expect(Array.from(ranksOf('along', 5))).toEqual([0, 1, 2, 3, 4]);
    expect(Array.from(ranksOf('back', 5))).toEqual([4, 3, 2, 1, 0]);
    expect(Array.from(ranksOf('out', 5))).toEqual([2, 1, 0, 1, 2]);
    expect(Array.from(ranksOf('in', 5))).toEqual([0, 1, 2, 1, 0]);
    expect(Array.from(ranksOf('mixed', 5, seededBy(2))).sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4]);
  });
});

describe('parts', () => {
  const play = (motion: string, count: number, seconds: number, moment: Partial<Moment> = {}, each?: (springs: Springs[], parts: Part[]) => void) => {
    const parts = partsOf(motion);
    const springs = parts.map(part => springsFor(part, count));
    let time = 0, moving = true;
    while (time < seconds && moving) {
      time += STEP;
      moving = false;
      parts.forEach((part, at) => {
        if (drivePart(part, springs[at]!, { time, em: EM, ...moment })) moving = true;
      });
      each?.(springs, parts);
    }
    return { parts, springs, time };
  };

  it('lands every letter on the line as plain text, never below it', () => {
    const start = partsOf('enter fall');
    expect(poseOf(start, [springsFor(start[0]!, 12)], 5, EM, 1).fade).toBe(0);
    const { parts, springs, time } = play('enter fall', 12, 10, {}, (now, parts) => {
      for (let index = 0; index < 12; index++) expect(poseOf(parts, now, index, EM, 1).y).toBeLessThanOrEqual(0);
    });
    expect(time).toBeLessThan(3.5);
    for (let index = 0; index < 12; index++) {
      const pose = poseOf(parts, springs, index, EM, 1);
      expect(transformOf(pose)).toBe('');
      expect(pose.fade).toBe(1);
    }
  });

  it('holds each letter back by its place in the order', () => {
    const parts = partsOf('enter lift');
    const springs = [springsFor(parts[0]!, 3)];
    for (let time = STEP; time < 0.03; time += STEP) drivePart(parts[0]!, springs[0]!, { time, em: EM, ranks: [2, 1, 0] });
    expect(springs[0]!.value[2]).toBeLessThan(1);
    expect(springs[0]!.value[0]).toBe(1);
  });

  it('hops a touched letter about a quarter of the type size and rests it again', () => {
    const parts = partsOf('touch hop');
    const springs = [springsFor(parts[0]!, 2)];
    kick(parts[0]!, springs[0]!, 1);
    kick(parts[0]!, springs[0]!, 7);
    let highest = 0, steps = 0;
    while (drivePart(parts[0]!, springs[0]!, { time: 0, em: EM }) && steps++ < 10_000) {
      const pose = poseOf(parts, springs, 1, EM, 0);
      expect(pose.y).toBeLessThanOrEqual(0);
      highest = Math.min(highest, pose.y);
    }
    expect(-highest / EM).toBeGreaterThan(0.2);
    expect(-highest / EM).toBeLessThan(0.35);
    expect(steps * STEP).toBeLessThan(1.5);
    expect(springs[0]!.value[0]).toBe(0);
    expect(transformOf(poseOf(parts, springs, 1, EM, 0))).toBe('');
  });

  it('presses deepest under the pointer, deeper when pressed, and lets go when it leaves', () => {
    const under = play('point squash', 2, 3, { away: [0, 4 * EM] });
    const near = poseOf(under.parts, under.springs, 0, EM, 0);
    expect(near.height).toBeCloseTo(0.65, 2);
    expect(near.width).toBeGreaterThan(1);
    expect(poseOf(under.parts, under.springs, 1, EM, 0).height).toBeCloseTo(1, 2);
    const pressed = play('point squash', 1, 3, { away: [0], pressed: true });
    expect(poseOf(pressed.parts, pressed.springs, 0, EM, 0).height).toBeCloseTo(0.405, 2);
    const parts = partsOf('point squash');
    let highest = 0, steps = 0;
    while (drivePart(parts[0]!, pressed.springs[0]!, { time: 0, em: EM }) && steps++ < 10_000) highest = Math.max(highest, poseOf(parts, pressed.springs, 0, EM, 0).height);
    expect(highest).toBeGreaterThan(1.05);
    expect(steps * STEP).toBeLessThan(1.2);
    expect(pressed.springs[0]!.value[0]).toBe(0);
  });

  it('waves from the set height and stays within a quarter of it', () => {
    const parts = partsOf('wave stretch');
    const springs = [springsFor(parts[0]!, 20)];
    expect(poseOf(parts, springs, 3, EM, 0).height).toBe(1);
    for (let time = 0; time < 5; time += 0.05) {
      expect(drivePart(parts[0]!, springs[0]!, { time, em: EM })).toBe(true);
      for (let index = 0; index < 20; index++) expect(Math.abs(poseOf(parts, springs, index, EM, 0).height - 1)).toBeLessThanOrEqual(0.25);
    }
  });

  it('adds the parts of one letter together', () => {
    const parts = partsOf('point lift, point sway, point stretch');
    const springs = parts.map(part => springsFor(part, 1));
    for (const each of springs) each.value[0] = 1;
    const pose = poseOf(parts, springs, 0, EM, 0);
    expect(pose).toMatchObject({ y: -0.25 * EM, skew: 0, width: 1, fade: 1 });
    expect(pose.angle).toBeCloseTo(0.18);
    expect(pose.height).toBeCloseTo(1.4);
    expect(transformOf(pose)).toBe('translate3d(0, -20.00px, 0) rotate(0.1800rad) skewX(0.0000rad) scale(1.0000, 1.4000)');
  });

  it('keeps every drive with every move readable, and rests all but a wave', () => {
    for (const drive of DRIVES) for (const move of MOVES) {
      const parts = partsOf(`${drive} ${move}`);
      const springs = [springsFor(parts[0]!, 6)];
      kick(parts[0]!, springs[0]!, 2, true);
      let moving = true;
      for (let time = STEP; time < 8; time += STEP) {
        moving = drivePart(parts[0]!, springs[0]!, { time, em: EM, away: time < 1 ? [0, 20, 40, 60, 80, 100] : null, pressed: time < 0.5 });
        for (let index = 0; index < 6; index++) {
          const pose = poseOf(parts, springs, index, EM, index % 2 ? 1 : -1);
          for (const value of Object.values(pose)) expect(Number.isFinite(value)).toBe(true);
          expect(pose.height).toBeGreaterThanOrEqual(0.2);
          expect(pose.height).toBeLessThanOrEqual(2);
          expect(Math.abs(pose.y)).toBeLessThanOrEqual(3 * EM);
          expect(pose.fade).toBeGreaterThanOrEqual(0);
          expect(pose.fade).toBeLessThanOrEqual(1);
        }
      }
      expect(moving).toBe(drive === 'wave');
    }
  });
});

describe('pile', () => {
  const pen: Pen = { width: 600, height: 200 };
  const settle = (bodies: ReturnType<typeof pileBody>[], space: Pen) => {
    let calm = 0, steps = 0;
    while (calm < PILE_CALM_STEPS && steps < 20_000) {
      calm = pileCalm(pileStep(bodies, space, EM), EM) ? calm + 1 : 0;
      steps++;
    }
    return steps * STEP;
  };
  const make = () => {
    const random = lehmer(7);
    return Array.from({ length: 14 }, (_, index) => pileBody(30 + index * 40, 40, 30 + (index % 3) * 20, EM, random));
  };

  it('comes to rest inside its box without letters sharing a place', () => {
    const bodies = make();
    expect(settle(bodies, pen)).toBeLessThan(6);
    for (const body of bodies) {
      expect(body.x).toBeGreaterThanOrEqual(body.r - 0.5);
      expect(body.x).toBeLessThanOrEqual(pen.width - body.r + 0.5);
      expect(body.y).toBeLessThanOrEqual(pen.height - body.r + 0.5);
    }
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i]!, b = bodies[j]!;
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan((a.r + b.r) * 0.9);
    }
  });

  it('lifts on a toss, moves away from the pointer and rests again', () => {
    const bodies = make();
    settle(bodies, pen);
    const lowest = Math.min(...bodies.map(body => body.y));
    toss(bodies, EM, lehmer(3));
    for (let step = 0; step < 20; step++) pileStep(bodies, pen, EM);
    expect(Math.min(...bodies.map(body => body.y))).toBeLessThan(lowest - EM / 2);
    expect(settle(bodies, pen)).toBeLessThan(6);
    const pointer = { x: bodies[0]!.x, y: bodies[0]!.y, r: EM * 0.6 };
    for (let step = 0; step < 30; step++) pileStep(bodies, { ...pen, pointer }, EM);
    for (const body of bodies) expect(Math.hypot(body.x - pointer.x, body.y - pointer.y)).toBeGreaterThan((body.r + pointer.r) * 0.85);
  });

  it('holds letters in a box narrower than before', () => {
    const bodies = make();
    settle(bodies, pen);
    const narrow: Pen = { width: 240, height: 200 };
    settle(bodies, narrow);
    for (const body of bodies) expect(body.x).toBeLessThanOrEqual(narrow.width - body.r + 0.5);
  });
});
