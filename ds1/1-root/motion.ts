export const motion = {
  time: { fade: 120, quick: 140, move: 200, exit: 260, enter: 380 },
  curve: {
    out: 'cubic-bezier(0.23, 1, 0.32, 1)',
    move: 'cubic-bezier(0.2, 0, 0, 1)',
    drop: 'cubic-bezier(0.2, 1, 0.1, 1)',
    panel: 'cubic-bezier(0.32, 0.72, 0, 1)',
  },
  drop: { shortest: 330, longest: 550, far: 1500 },
} as const;

export const KEPT_WITH_REDUCED_MOTION = ['fade'] as const;

export const longestTransition = 400;
