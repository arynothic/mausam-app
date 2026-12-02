export const motion = {
  duration: {
    instant: 120,
    fast: 180,
    normal: 260,
    slow: 380,
  },
  spring: {
    utility: { damping: 24, stiffness: 280, mass: 0.9 },
  },
  stagger: {
    card: 40,
  },
} as const;

export type Motion = typeof motion;
