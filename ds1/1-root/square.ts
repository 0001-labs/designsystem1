export const square = 20;
export const squareSizes = [16, 20, 24, 28] as const;
export type SquareSize = (typeof squareSizes)[number];
