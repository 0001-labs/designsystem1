import type { Mark } from './field';

type Pen = CanvasRenderingContext2D;

const QUARTER = Math.PI / 2;

export const MARK: Record<Mark, { fades: boolean; draw(pen: Pen, side: number, level: number, turn: number): void }> = {
  square: { fades: true, draw(pen, side, _level, turn) {
    const reach = side * 0.45;
    pen.rotate(turn * QUARTER);
    pen.fillRect(-reach, -reach, reach * 2, reach * 2);
  } },
  dot: { fades: false, draw(pen, side, level) {
    pen.beginPath();
    pen.arc(0, 0, Math.min(1, level) * side * 0.4, 0, Math.PI * 2);
    pen.fill();
  } },
  ring: { fades: false, draw(pen, side, level) {
    pen.beginPath();
    pen.arc(0, 0, Math.min(1, level) * side * 0.35, 0, Math.PI * 2);
    pen.stroke();
  } },
  arc: { fades: true, draw(pen, side, _level, turn) {
    const half = side / 2;
    pen.rotate(turn * QUARTER);
    pen.beginPath();
    pen.arc(-half, -half, half, 0, QUARTER);
    pen.moveTo(0, half);
    pen.arc(half, half, half, Math.PI, Math.PI * 1.5);
    pen.stroke();
  } },
  slash: { fades: true, draw(pen, side, _level, turn) {
    const half = side / 2;
    pen.rotate(turn * QUARTER);
    pen.beginPath();
    pen.moveTo(-half, half);
    pen.lineTo(half, -half);
    pen.stroke();
  } },
  cross: { fades: false, draw(pen, side, level, turn) {
    const arm = Math.min(1, level) * side * 0.35;
    pen.rotate(turn * QUARTER / 2);
    pen.beginPath();
    pen.moveTo(-arm, 0);
    pen.lineTo(arm, 0);
    pen.moveTo(0, -arm);
    pen.lineTo(0, arm);
    pen.stroke();
  } },
  half: { fades: true, draw(pen, side, _level, turn) {
    const half = side / 2;
    pen.rotate(turn * QUARTER);
    pen.beginPath();
    pen.moveTo(-half, -half);
    pen.lineTo(half, -half);
    pen.lineTo(-half, half);
    pen.fill();
  } },
};
