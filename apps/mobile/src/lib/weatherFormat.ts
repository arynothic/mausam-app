import type { LucideIcon } from "lucide-react-native";
import Cloud from "lucide-react-native/icons/cloud";
import CloudDrizzle from "lucide-react-native/icons/cloud-drizzle";
import CloudFog from "lucide-react-native/icons/cloud-fog";
import CloudLightning from "lucide-react-native/icons/cloud-lightning";
import CloudMoon from "lucide-react-native/icons/cloud-moon";
import CloudRain from "lucide-react-native/icons/cloud-rain";
import CloudSnow from "lucide-react-native/icons/cloud-snow";
import CloudSun from "lucide-react-native/icons/cloud-sun";
import Moon from "lucide-react-native/icons/moon";
import Sun from "lucide-react-native/icons/sun";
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

export function formatPrecipitation(
  mm: number | undefined,
  unit: Units["precipitation"] = "mm",
): string {
  if (mm === undefined) return "—";
  if (unit === "in") {
    const inches = mm / 25.4;
    return `${inches < 0.1 && inches > 0 ? inches.toFixed(2) : inches.toFixed(1)} in`;
  }
  return `${mm < 1 && mm > 0 ? mm.toFixed(1) : String(Math.round(mm))} mm`;
}

export function formatCompassDirection(deg?: number): string {
  if (deg === undefined || Number.isNaN(deg)) return "";
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;
  const idx = Math.round(((deg % 360) + 360) % 360 / 45) % 8;
  return dirs[idx] ?? "N";
}

export function getUvLevelKey(uv?: number): "low" | "moderate" | "high" | "veryHigh" | "extreme" | null {
  if (uv === undefined || Number.isNaN(uv)) return null;
  if (uv < 3) return "low";
  if (uv < 6) return "moderate";
  if (uv < 8) return "high";
  if (uv < 11) return "veryHigh";
  return "extreme";
}

export function formatDayLabel(isoDate: string, todayLabel = "Today"): string {
  const todayIso = new Date().toISOString().slice(0, 10);
  const localNow = new Date();
  const localIso = `${String(localNow.getFullYear())}-${String(localNow.getMonth() + 1).padStart(2, "0")}-${String(localNow.getDate()).padStart(2, "0")}`;
  if (isoDate === todayIso || isoDate === localIso) return todayLabel;
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

export function selectUpcomingHours<T extends { time: string }>(
  hourly: T[],
  count = 24,
  now = new Date(),
): T[] {
  const cutoff = now.getTime() - 45 * 60_000;
  const upcoming = hourly.filter((h) => {
    const t = new Date(h.time).getTime();
    return !Number.isNaN(t) && t >= cutoff;
  });
  return (upcoming.length > 0 ? upcoming : hourly).slice(0, count);
}

export function formatHourLabel(isoTime: string, isNow = false, nowLabel = "Now"): string {
  if (isNow) return nowLabel;
  const parsed = new Date(isoTime);
  if (Number.isNaN(parsed.getTime())) return isoTime;
  return parsed.toLocaleTimeString([], { hour: "numeric" });
}

export function formatSunTime(isoTime?: string): string {
  if (!isoTime) return "—";
  const parsed = new Date(isoTime);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatDaylightDuration(sunriseIso?: string, sunsetIso?: string): string | null {
  if (!sunriseIso || !sunsetIso) return null;
  const rise = new Date(sunriseIso).getTime();
  const set = new Date(sunsetIso).getTime();
  if (Number.isNaN(rise) || Number.isNaN(set) || set <= rise) return null;
  const totalMin = Math.round((set - rise) / 60_000);
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  return `${String(hours)}h ${String(mins)}m`;
}

export function getWeatherIcon(weatherCode?: number, isDay = true): LucideIcon {
  if (weatherCode === undefined || weatherCode === 0) {
    return isDay ? Sun : Moon;
  }
  if (weatherCode >= 95) return CloudLightning;
  if ((weatherCode >= 71 && weatherCode <= 77) || weatherCode === 85 || weatherCode === 86) {
    return CloudSnow;
  }
  if (weatherCode >= 51 && weatherCode <= 57) return CloudDrizzle;
  if ((weatherCode >= 61 && weatherCode <= 67) || (weatherCode >= 80 && weatherCode <= 82)) {
    return CloudRain;
  }
  if (weatherCode === 45 || weatherCode === 48) return CloudFog;
  if (weatherCode === 1 || weatherCode === 2) return isDay ? CloudSun : CloudMoon;
  return Cloud;
}
