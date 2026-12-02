import type { ColorScheme } from "./colors";

/** Atmospheric hero sky washes keyed by weather mood (not full-screen). */
export type WeatherMood =
  | "clear_day"
  | "clear_night"
  | "cloudy"
  | "rain"
  | "storm"
  | "fog"
  | "heat"
  | "cold";

interface GradientStop {
  colors: [string, string, string];
  locations?: [number, number, number];
}

export interface HeroPalette extends GradientStop {
  ink: string;
  inkMuted: string;
  hairline: string;
  chipBg: string;
  chipActiveBg: string;
  chipActiveInk: string;
  accent: string;
  statusBarStyle: "light" | "dark";
}

export const weatherGradients: Record<WeatherMood, GradientStop> = {
  clear_day: {
    colors: ["#DAEBF2", "#E6F0F2", "#F2F4F1"],
    locations: [0, 0.55, 1],
  },
  clear_night: {
    colors: ["#182334", "#223047", "#2B3B56"],
    locations: [0, 0.55, 1],
  },
  cloudy: {
    colors: ["#DCE1E7", "#E6EAEB", "#F2F1EC"],
    locations: [0, 0.55, 1],
  },
  rain: {
    colors: ["#C7D4E2", "#D7E1EB", "#EAEFF2"],
    locations: [0, 0.55, 1],
  },
  storm: {
    colors: ["#2C394A", "#38485C", "#475970"],
    locations: [0, 0.55, 1],
  },
  fog: {
    colors: ["#DDE0E2", "#E8EAE9", "#F3F2EE"],
    locations: [0, 0.55, 1],
  },
  heat: {
    colors: ["#F7DFCA", "#F7E9DB", "#F6F2EC"],
    locations: [0, 0.55, 1],
  },
  cold: {
    colors: ["#D4E5F2", "#E3EEF5", "#F1F3F2"],
    locations: [0, 0.55, 1],
  },
};

export const weatherGradientsDark: Record<WeatherMood, GradientStop> = {
  clear_day: {
    colors: ["#142B36", "#132129", "#0E1116"],
    locations: [0, 0.6, 1],
  },
  clear_night: {
    colors: ["#101827", "#111622", "#0E1116"],
    locations: [0, 0.6, 1],
  },
  cloudy: {
    colors: ["#1E252E", "#171C24", "#0E1116"],
    locations: [0, 0.6, 1],
  },
  rain: {
    colors: ["#152333", "#131C26", "#0E1116"],
    locations: [0, 0.6, 1],
  },
  storm: {
    colors: ["#18202C", "#131822", "#0E1116"],
    locations: [0, 0.6, 1],
  },
  fog: {
    colors: ["#21262B", "#181C21", "#0E1116"],
    locations: [0, 0.6, 1],
  },
  heat: {
    colors: ["#2F1D14", "#201714", "#0E1116"],
    locations: [0, 0.6, 1],
  },
  cold: {
    colors: ["#142534", "#121B24", "#0E1116"],
    locations: [0, 0.6, 1],
  },
};

const LIGHT_DARK_INK_MOODS = new Set<WeatherMood>(["storm", "clear_night"]);

export function getWeatherGradient(mood: WeatherMood, scheme: ColorScheme): GradientStop {
  return scheme === "dark" ? weatherGradientsDark[mood] : weatherGradients[mood];
}

export function getHeroPalette(mood: WeatherMood, scheme: ColorScheme): HeroPalette {
  const stop = getWeatherGradient(mood, scheme);
  const darkSurface = scheme === "dark" || LIGHT_DARK_INK_MOODS.has(mood);

  if (darkSurface) {
    return {
      ...stop,
      ink: "#F4F7FA",
      inkMuted: "#D2DBE8",
      hairline: "rgba(244, 247, 250, 0.16)",
      chipBg: "rgba(244, 247, 250, 0.10)",
      chipActiveBg: "#F4F7FA",
      chipActiveInk: "#131A24",
      accent: "#7CD1D4",
      statusBarStyle: "light",
    };
  }

  return {
    ...stop,
    ink: "#141513",
    inkMuted: "#434743",
    hairline: "rgba(20, 21, 19, 0.12)",
    chipBg: "rgba(255, 255, 255, 0.56)",
    chipActiveBg: "#1B5E63",
    chipActiveInk: "#FFFFFF",
    accent: "#1B5E63",
    statusBarStyle: "dark",
  };
}

export function defaultWeatherMood(isDay: boolean): WeatherMood {
  return isDay ? "clear_day" : "clear_night";
}

export function deriveWeatherMood(
  weatherCode?: number,
  isDay = true,
  tempC?: number,
): WeatherMood {
  if (weatherCode !== undefined) {
    if (weatherCode >= 95) return "storm";
    if ((weatherCode >= 51 && weatherCode <= 67) || (weatherCode >= 80 && weatherCode <= 82)) {
      return "rain";
    }
    if (weatherCode === 45 || weatherCode === 48) return "fog";
    if (weatherCode >= 1 && weatherCode <= 3) return "cloudy";
  }
  if (tempC !== undefined) {
    if (tempC >= 37) return "heat";
    if (tempC <= 12) return "cold";
  }
  return defaultWeatherMood(isDay);
}
