import type { ColorScheme } from "./colors";

/** Subtle hero gradients keyed by weather mood (not full-screen). */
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

export const weatherGradients: Record<WeatherMood, GradientStop> = {
  clear_day: {
    colors: ["#DCEFF6", "#EDF4F2", "#F5F4F0"],
    locations: [0, 0.5, 1],
  },
  clear_night: {
    colors: ["#1A2332", "#171B22", "#121210"],
    locations: [0, 0.55, 1],
  },
  cloudy: {
    colors: ["#D6DCE4", "#E9E9E4", "#F5F4F0"],
    locations: [0, 0.45, 1],
  },
  rain: {
    colors: ["#B9CAE0", "#DCE4EE", "#F5F4F0"],
    locations: [0, 0.45, 1],
  },
  storm: {
    colors: ["#4C5D70", "#7D8B9B", "#EAEAE5"],
    locations: [0, 0.4, 1],
  },
  fog: {
    colors: ["#D4D8DC", "#E8EAED", "#F5F4F0"],
    locations: [0, 0.45, 1],
  },
  heat: {
    colors: ["#FDE3CE", "#F9EFE4", "#F5F4F0"],
    locations: [0, 0.45, 1],
  },
  cold: {
    colors: ["#D1E5F4", "#EAF1F6", "#F5F4F0"],
    locations: [0, 0.45, 1],
  },
};

export const weatherGradientsDark: Record<WeatherMood, GradientStop> = {
  clear_day: {
    colors: ["#1B343E", "#192629", "#1C1C19"],
    locations: [0, 0.55, 1],
  },
  clear_night: {
    colors: ["#182233", "#181C24", "#1C1C19"],
    locations: [0, 0.55, 1],
  },
  cloudy: {
    colors: ["#262B33", "#202226", "#1C1C19"],
    locations: [0, 0.5, 1],
  },
  rain: {
    colors: ["#1C2B3B", "#1B222B", "#1C1C19"],
    locations: [0, 0.5, 1],
  },
  storm: {
    colors: ["#222938", "#1E222B", "#1C1C19"],
    locations: [0, 0.5, 1],
  },
  fog: {
    colors: ["#282C30", "#212325", "#1C1C19"],
    locations: [0, 0.5, 1],
  },
  heat: {
    colors: ["#3B2418", "#291F19", "#1C1C19"],
    locations: [0, 0.5, 1],
  },
  cold: {
    colors: ["#1A2D3D", "#1A232B", "#1C1C19"],
    locations: [0, 0.5, 1],
  },
};

export function getWeatherGradient(mood: WeatherMood, scheme: ColorScheme): GradientStop {
  return scheme === "dark" ? weatherGradientsDark[mood] : weatherGradients[mood];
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
