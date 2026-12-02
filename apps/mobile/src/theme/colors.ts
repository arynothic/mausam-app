/**
 * Editorial atmospheric palette — warm mineral alabaster in light mode,
 * deep night-sky slate in dark mode, with one monsoon-teal accent and
 * WCAG AA-verified contrast pairs across text, controls, and severities.
 */

export const palette = {
  light: {
    background: "#F6F4EF",
    surface: "#FFFFFF",
    surfaceSubtle: "#F1EFE9",
    surfaceMuted: "#ECEAE2",
    text: "#141513",
    textSecondary: "#4D4F4A",
    textTertiary: "#61625B",
    border: "#D6D4CB",
    borderStrong: "#8E8D84",
    accent: "#1B5E63",
    accentMuted: "#DCECEB",
    onAccent: "#FFFFFF",
    heroOverlay: "rgba(255, 255, 255, 0.72)",
    weather: {
      sun: "#C97A16",
      rain: "#2C5E8A",
      wind: "#3A6B6E",
      uvHigh: "#A84A14",
    },
  },
  dark: {
    background: "#0E1116",
    surface: "#161B22",
    surfaceSubtle: "#1A2029",
    surfaceMuted: "#212832",
    text: "#F3F5F7",
    textSecondary: "#B3BCC7",
    textTertiary: "#8A95A5",
    border: "#28303D",
    borderStrong: "#677387",
    accent: "#68C1C4",
    accentMuted: "#163236",
    onAccent: "#0C1A1C",
    heroOverlay: "rgba(14, 17, 22, 0.68)",
    weather: {
      sun: "#F2B05E",
      rain: "#7CB2E8",
      wind: "#7CD1D4",
      uvHigh: "#F28B50",
    },
  },
} as const;

export const severityColors = {
  light: {
    info: { fg: "#1B5E63", bg: "#DCECEB", border: "#9CC5C3" },
    good: { fg: "#1F5C3F", bg: "#DCF2E4", border: "#95CEAC" },
    caution: { fg: "#784900", bg: "#FEF3C7", border: "#E5C158" },
    warning: { fg: "#9A3412", bg: "#FFEDD5", border: "#F4A468" },
    severe: { fg: "#991B1B", bg: "#FEE2E2", border: "#EC8F8F" },
  },
  dark: {
    info: { fg: "#7CD1D4", bg: "#143033", border: "#265A5E" },
    good: { fg: "#7EE0A8", bg: "#123222", border: "#276244" },
    caution: { fg: "#FCD34D", bg: "#382407", border: "#7C5210" },
    warning: { fg: "#FDBA74", bg: "#3B1908", border: "#8F4219" },
    severe: { fg: "#FCA5A5", bg: "#3D1014", border: "#8F262E" },
  },
} as const;

export type ColorScheme = keyof typeof palette;

export type ThemeColorsFor<S extends ColorScheme> = (typeof palette)[S] & {
  severity: (typeof severityColors)[S];
};

export type ThemeColors = ThemeColorsFor<ColorScheme>;

export function resolveColors<S extends ColorScheme>(scheme: S): ThemeColorsFor<S> {
  return {
    ...palette[scheme],
    severity: severityColors[scheme],
  };
}
