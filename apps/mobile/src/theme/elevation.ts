import type { ViewStyle } from "react-native";

/**
 * Quiet editorial elevation: light mode uses subtle hairline + whisper lift;
 * dark mode relies on tonal surface stepping rather than drop shadows.
 */
export const elevation: Record<"none" | "sm" | "md", ViewStyle> = {
  none: {
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: "#141513",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: "#141513",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
};

export type Elevation = typeof elevation;
