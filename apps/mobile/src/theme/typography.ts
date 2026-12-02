import type { TextStyle } from "react-native";

export const fontFamily = {
  light: "PlusJakartaSans_300Light",
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
} as const;

export const typography = {
  heroTemp: {
    fontFamily: fontFamily.light,
    fontSize: 72,
    lineHeight: 76,
    letterSpacing: -2.8,
  },
  display: {
    fontFamily: fontFamily.regular,
    fontSize: 44,
    lineHeight: 48,
    letterSpacing: -1.4,
  },
  title1: {
    fontFamily: fontFamily.semibold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.6,
  },
  title2: {
    fontFamily: fontFamily.semibold,
    fontSize: 21,
    lineHeight: 26,
    letterSpacing: -0.3,
  },
  title3: {
    fontFamily: fontFamily.semibold,
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.15,
  },
  body: {
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 23,
    letterSpacing: 0,
  },
  bodySmall: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
  },
  caption: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.15,
  },
  micro: {
    fontFamily: fontFamily.medium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.2,
  },
} as const satisfies Record<string, TextStyle>;

export type Typography = typeof typography;

/** Minimum accessible touch target across iOS (44pt) and Android (48dp). */
export const minTouchTarget = 48;
