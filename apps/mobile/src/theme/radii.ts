/** Tight editorial radius scale (paired with borderCurve: 'continuous'). */
export const radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 24,
  pill: 999,
} as const;

export type Radii = typeof radii;
