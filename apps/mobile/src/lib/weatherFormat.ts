import type { LucideIcon } from "lucide-react-native";
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from "lucide-react-native";
import type { Units } from "@mausam/shared";

export function convertTemp(tempC: number, unit: Units["temperature"] = "celsius"): number {
  return unit === "fahrenheit" ? (tempC * 9) / 5 + 32 : tempC;
}

export function formatTemp(
  tempC: number,
  unit: Units["temperature"] = "celsius",
  withUnit = false,
): string {
  const val = Math.round(convertTemp(tempC, unit));
  if (!withUnit) return `${String(val)}°`;
  return `${String(val)}°${unit === "fahrenheit" ? "F" : "C"}`;
}

export function formatSpeed(kmh: number, unit: Units["windSpeed"] = "kmh"): string {
  if (unit === "mph") {
    return `${String(Math.round(kmh * 0.621371))} mph`;
  }
  return `${String(Math.round(kmh))} km/h`;
}

export function formatDayLabel(isoDate: string, todayLabel = "Today"): string {
  const todayIso = new Date().toISOString().slice(0, 10);
  if (isoDate === todayIso) return todayLabel;
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

export function getWeatherIcon(weatherCode?: number, isDay = true): LucideIcon {
  if (weatherCode === undefined || weatherCode === 0) {
    return isDay ? Sun : Moon;
  }
  if (weatherCode >= 95) return CloudLightning;
  if (weatherCode >= 71 && weatherCode <= 77) return CloudSnow;
  if ((weatherCode >= 51 && weatherCode <= 67) || (weatherCode >= 80 && weatherCode <= 82)) {
    return CloudRain;
  }
  if (weatherCode === 45 || weatherCode === 48) return CloudFog;
  if (weatherCode === 1 || weatherCode === 2) return CloudSun;
  return Cloud;
}
