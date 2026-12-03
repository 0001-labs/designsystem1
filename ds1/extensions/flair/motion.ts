import { named, pick, type Random } from './seed';

export const FLAIR_TYPES = ['drop', 'pile', 'squash', 'wave'] as const;
export type FlairType = (typeof FLAIR_TYPES)[number];
export const DRIVES = ['enter', 'point', 'touch', 'wave'] as const;
export type Drive = (typeof DRIVES)[number];
export const MOVES = ['fall', 'hop', 'lift', 'squash', 'stretch', 'lean', 'sway'] as const;
export type Move = (typeof MOVES)[number];
export const ORDERS = ['along', 'back', 'out', 'in', 'mixed'] as const;
export type Order = (typeof ORDERS)[number];
export type Part = { drive: Drive; move: Move };
export type FlairRecipe = { parts: Part[] | 'pile'; order: Order };

export const STEP = 1 / 120;

const GRAVITY = 40;
const STAGGER = 0.045;
const REACH = 0.8;
const PRESS = 1.7;
const KICK = 1.35;
const WAVE_AMOUNT = 0.55;
const WAVE_SPEED = 0.55;
const WAVE_LAG = 0.11;
const WAVE_RAMP = 0.6;
const PILE_PASSES = 6;
const PILE_DRAG = 0.995;
const PILE_FRICTION = 0.9;
const PILE_BOUNCE = 0.35;
const PILE_RELEASE = 0.5;
const PILE_CALM = 60;

const PRESETS: Record<Exclude<FlairType, 'pile'>, string> = {
  drop: 'enter fall, touch hop',
  squash: 'point squash',
  wave: 'wave stretch',
};

export type Pose = { y: number; angle: number; skew: number; width: number; height: number; fade: number };

const SOFT = { stiffness: 380, damping: 13 };
const SLOW = { stiffness: 200, damping: 10 };

const MOVE: Record<Move, { stiffness: number; damping: number; pose(amount: number, em: number, bias: number): Partial<Pose> }> = {
  fall: { stiffness: 40, damping: 6, pose: (amount, em, bias) => ({ y: -Math.abs(amount) * 1.4 * em, angle: amount * bias * 0.25, fade: Math.max(0, 1 - Math.max(0, Math.abs(amount) - 0.4) / 0.6) }) },
  hop: { ...SOFT, pose: (amount, em) => ({ y: -Math.abs(amount) * 0.3 * em }) },
  lift: { ...SOFT, pose: (amount, em) => ({ y: -amount * 0.25 * em }) },
  squash: { ...SOFT, pose: amount => {
    const height = Math.max(0.2, 1 - 0.35 * amount);
    return { height, width: 1 + (1 - height) * 0.45 };
  } },
  stretch: { ...SOFT, pose: amount => ({ height: Math.max(0.2, 1 + 0.4 * amount) }) },
  lean: { ...SLOW, pose: amount => ({ skew: -amount * 0.3 }) },
  sway: { ...SLOW, pose: amount => ({ angle: amount * 0.18 }) },
};

export function lettersOf(text: string): string[][] {
  const split = typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? (word: string) => Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(word), part => part.segment)
    : (word: string) => Array.from(word);
  return text.trim().split(/\s+/).filter(Boolean).map(split);
}

export function partsOf(motion: string | null | undefined): Part[] {
  return String(motion ?? '').split(',').flatMap(pair => {
    const [first, second] = pair.trim().split(/\s+/);
    const drive = named(DRIVES, first), move = named(MOVES, second);
    return drive && move ? [{ drive, move }] : [];
  });
}

export function generatedParts(random: Random): Part[] {
  const first: Part = { drive: pick(['enter', 'wave'] as const, random), move: pick(MOVES, random) };
  return [first, { drive: pick(['point', 'touch'] as const, random), move: pick(MOVES.filter(move => move !== first.move), random) }];
}

export function flairRecipe(asked: { type?: string | null; motion?: string | null; order?: string | null }, seed?: Random): FlairRecipe {
  const order = named(ORDERS, asked.order);
  if (asked.type === 'pile') return { parts: 'pile', order: order ?? 'along' };
  const written = partsOf(asked.motion);
  const preset = named(FLAIR_TYPES, asked.type);
  if (written.length || preset || !seed) return { parts: written.length ? written : partsOf(PRESETS[(preset ?? 'drop') as keyof typeof PRESETS]), order: order ?? 'along' };
  const parts = generatedParts(seed);
  const drawn = pick(ORDERS, seed);
  return { parts, order: order ?? drawn };
}

export function ranksOf(order: Order, count: number, random: Random = Math.random): Float32Array {
  const middle = (count - 1) / 2;
  const ranks = Float32Array.from({ length: count }, (_, index) => order === 'back' ? count - 1 - index : order === 'out' ? Math.abs(index - middle) : order === 'in' ? middle - Math.abs(index - middle) : index);
  if (order === 'mixed') for (let index = count - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [ranks[index], ranks[other]] = [ranks[other]!, ranks[index]!];
  }
  return ranks;
}

export type Springs = { value: Float32Array; speed: Float32Array };

export function springsFor(part: Part, count: number): Springs {
  return { value: new Float32Array(count).fill(part.drive === 'enter' ? 1 : 0), speed: new Float32Array(count) };
}

export type Moment = { time: number; em: number; ranks?: ArrayLike<number> | null; away?: ArrayLike<number> | null; pressed?: boolean };

export function drivePart(part: Part, springs: Springs, moment: Moment, dt = STEP): boolean {
  const { stiffness, damping } = MOVE[part.move];
  let moving = false;
  for (let index = 0; index < springs.value.length; index++) {
    const rank = moment.ranks?.[index] ?? index;
    if (part.drive === 'wave') {
      springs.value[index] = WAVE_AMOUNT * Math.min(1, moment.time / WAVE_RAMP) * Math.sin(2 * Math.PI * (WAVE_SPEED * moment.time - WAVE_LAG * rank));
      moving = true;
      continue;
    }
    if (part.drive === 'enter' && moment.time < rank * STAGGER) {
      moving = true;
      continue;
    }
    const target = part.drive === 'point' && moment.away
      ? Math.exp(-((moment.away[index]! / (REACH * moment.em)) ** 2)) * (moment.pressed ? PRESS : 1)
      : 0;
    const value = springs.value[index]!;
    let speed = springs.speed[index]!;
    speed += (stiffness * (target - value) - damping * speed) * dt;
    const next = value + speed * dt;
    if (Math.abs(next - target) < 0.001 && Math.abs(speed) < 0.01) {
      springs.value[index] = target;
      springs.speed[index] = 0;
    } else {
      springs.value[index] = next;
      springs.speed[index] = speed;
      moving = true;
    }
  }
  return moving;
}

export function kick(part: Part, springs: Springs, index: number, pressed = false): void {
  if (index >= 0 && index < springs.speed.length) springs.speed[index] = Math.sqrt(MOVE[part.move].stiffness) * KICK * (pressed ? PRESS : 1);
}

export function poseOf(parts: Part[], springs: Springs[], index: number, em: number, bias: number): Pose {
  const pose: Pose = { y: 0, angle: 0, skew: 0, width: 1, height: 1, fade: 1 };
  parts.forEach((part, at) => {
    const add = MOVE[part.move].pose(springs[at]!.value[index]!, em, bias);
    pose.y += add.y ?? 0;
    pose.angle += add.angle ?? 0;
    pose.skew += add.skew ?? 0;
    pose.width *= add.width ?? 1;
    pose.height *= add.height ?? 1;
    pose.fade *= add.fade ?? 1;
  });
  return pose;
}

export function transformOf(pose: Pose): string {
  const still = (value: number, rest: number) => Math.abs(value - rest) < 0.0005;
  if (still(pose.y, 0) && still(pose.angle, 0) && still(pose.skew, 0) && still(pose.width, 1) && still(pose.height, 1)) return '';
  return `translate3d(0, ${pose.y.toFixed(2)}px, 0) rotate(${pose.angle.toFixed(4)}rad) skewX(${pose.skew.toFixed(4)}rad) scale(${pose.width.toFixed(4)}, ${pose.height.toFixed(4)})`;
}

export type Body = { x: number; y: number; px: number; py: number; r: number; angle: number; wait: number };
export type Pen = { width: number; height: number; pointer?: { x: number; y: number; r: number } };

export function pileBody(x: number, y: number, width: number, em: number, random: () => number = Math.random): Body {
  return { x, y, px: x, py: y, r: (width + 0.72 * em) / 4, angle: 0, wait: random() * PILE_RELEASE };
}

export function pileStep(bodies: Body[], pen: Pen, em: number, dt = STEP): number {
  const gravity = GRAVITY * em * dt * dt;
  const before = bodies.map(body => [body.x, body.y] as const);
  const free: Body[] = [];
  for (const body of bodies) {
    if (body.wait > 0) {
      body.wait -= dt;
      continue;
    }
    free.push(body);
    const dx = (body.x - body.px) * PILE_DRAG;
    const dy = (body.y - body.py) * PILE_DRAG;
    body.px = body.x;
    body.py = body.y;
    body.x += dx;
    body.y += dy + gravity;
  }
  for (let pass = 0; pass < PILE_PASSES; pass++) {
    for (let i = 0; i < free.length; i++) {
      const a = free[i]!;
      for (let j = i + 1; j < free.length; j++) {
        const b = free[j]!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const reach = a.r + b.r;
        const square = dx * dx + dy * dy;
        if (square >= reach * reach || square === 0) continue;
        const distance = Math.sqrt(square);
        const push = (reach - distance) / distance / 2;
        a.x -= dx * push;
        a.y -= dy * push;
        b.x += dx * push;
        b.y += dy * push;
      }
    }
    for (const body of free) {
      const pointer = pen.pointer;
      if (pointer) {
        const dx = body.x - pointer.x;
        const dy = body.y - pointer.y;
        const reach = body.r + pointer.r;
        const square = dx * dx + dy * dy;
        if (square < reach * reach && square > 0) {
          const distance = Math.sqrt(square);
          body.x += (dx / distance) * (reach - distance);
          body.y += (dy / distance) * (reach - distance);
        }
      }
      const floor = pen.height - body.r;
      if (body.y > floor) {
        const fall = body.y - body.py;
        body.y = floor;
        body.py = pass === 0 && fall > 4 * gravity ? floor + fall * PILE_BOUNCE : Math.min(body.py, floor);
        body.px = body.x - (body.x - body.px) * PILE_FRICTION;
      }
      const right = Math.max(body.r, pen.width - body.r);
      if (body.x < body.r) {
        body.x = body.r;
        body.px = Math.max(body.px, body.x);
      } else if (body.x > right) {
        body.x = right;
        body.px = Math.min(body.px, body.x);
      }
    }
  }
  let moved = 0;
  bodies.forEach((body, index) => {
    if (body.wait > 0) {
      moved = Math.max(moved, gravity);
      return;
    }
    const [x, y] = before[index]!;
    body.angle += (body.x - x) / body.r;
    moved = Math.max(moved, Math.abs(body.x - x), Math.abs(body.y - y));
  });
  return moved;
}

export const pileCalm = (moved: number, em: number, dt = STEP): boolean => moved < (GRAVITY * em * dt * dt) / 2;
export const PILE_CALM_STEPS = PILE_CALM;

export function toss(bodies: Body[], em: number, random: () => number = Math.random): void {
  for (const body of bodies) {
    if (body.wait > 0) continue;
    body.py = body.y + em * (0.12 + 0.1 * random());
    body.px = body.x + em * (random() - 0.5) * 0.08;
  }
}
