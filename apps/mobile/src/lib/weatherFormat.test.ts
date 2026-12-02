import { describe, expect, it, vi } from "vitest";

vi.mock("lucide-react-native/icons/cloud", () => ({ default: "Cloud" }));
vi.mock("lucide-react-native/icons/cloud-drizzle", () => ({ default: "CloudDrizzle" }));
vi.mock("lucide-react-native/icons/cloud-fog", () => ({ default: "CloudFog" }));
vi.mock("lucide-react-native/icons/cloud-lightning", () => ({ default: "CloudLightning" }));
vi.mock("lucide-react-native/icons/cloud-moon", () => ({ default: "CloudMoon" }));
vi.mock("lucide-react-native/icons/cloud-rain", () => ({ default: "CloudRain" }));
vi.mock("lucide-react-native/icons/cloud-snow", () => ({ default: "CloudSnow" }));
vi.mock("lucide-react-native/icons/cloud-sun", () => ({ default: "CloudSun" }));
vi.mock("lucide-react-native/icons/moon", () => ({ default: "Moon" }));
vi.mock("lucide-react-native/icons/sun", () => ({ default: "Sun" }));

import {
  convertTemp,
  formatCompassDirection,
  formatDayLabel,
  formatDaylightDuration,
  formatPrecipitation,
  formatSpeed,
  formatTemp,
  getUvLevelKey,
  getWeatherIcon,
  selectUpcomingHours,
} from "./weatherFormat";

describe("weatherFormat", () => {
  it("converts and formats temperatures for celsius and fahrenheit", () => {
    expect(convertTemp(0, "celsius")).toBe(0);
    expect(convertTemp(0, "fahrenheit")).toBe(32);
    expect(convertTemp(25, "fahrenheit")).toBe(77);

    expect(formatTemp(28.6, "celsius")).toBe("29°");
    expect(formatTemp(28.6, "celsius", true)).toBe("29°C");
    expect(formatTemp(25, "fahrenheit")).toBe("77°");
    expect(formatTemp(25, "fahrenheit", true)).toBe("77°F");
  });

  it("formats wind speed in kmh and mph", () => {
    expect(formatSpeed(20.4, "kmh")).toBe("20 km/h");
    expect(formatSpeed(10, "mph")).toBe("6 mph");
  });

  it("formats today and future ISO date labels", () => {
    const todayIso = new Date().toISOString().slice(0, 10);
    expect(formatDayLabel(todayIso, "Today")).toBe("Today");
    expect(formatDayLabel(todayIso, "आज")).toBe("आज");
    expect(formatDayLabel("not-a-date", "Today")).toBe("not-a-date");
    const formatted = formatDayLabel("2026-12-02", "Today");
    expect(formatted.length).toBeGreaterThan(0);
  });

  it("maps WMO weather codes to appropriate icon tokens", () => {
    expect(getWeatherIcon(0, true)).toBe("Sun");
    expect(getWeatherIcon(0, false)).toBe("Moon");
    expect(getWeatherIcon(2, true)).toBe("CloudSun");
    expect(getWeatherIcon(2, false)).toBe("CloudMoon");
    expect(getWeatherIcon(3, true)).toBe("Cloud");
    expect(getWeatherIcon(45, true)).toBe("CloudFog");
    expect(getWeatherIcon(53, true)).toBe("CloudDrizzle");
    expect(getWeatherIcon(63, true)).toBe("CloudRain");
    expect(getWeatherIcon(73, true)).toBe("CloudSnow");
    expect(getWeatherIcon(85, true)).toBe("CloudSnow");
    expect(getWeatherIcon(95, true)).toBe("CloudLightning");
  });

  it("formats compass direction, UV level, precipitation, daylight, and upcoming hours", () => {
    expect(formatCompassDirection(0)).toBe("N");
    expect(formatCompassDirection(90)).toBe("E");
    expect(formatCompassDirection(225)).toBe("SW");
    expect(getUvLevelKey(1)).toBe("low");
    expect(getUvLevelKey(5)).toBe("moderate");
    expect(getUvLevelKey(7)).toBe("high");
    expect(getUvLevelKey(9)).toBe("veryHigh");
    expect(getUvLevelKey(12)).toBe("extreme");
    expect(formatPrecipitation(0.4, "mm")).toBe("0.4 mm");
    expect(formatPrecipitation(25.4, "in")).toBe("1.0 in");
    expect(
      formatDaylightDuration("2026-12-03T06:50:00.000Z", "2026-12-03T17:25:00.000Z"),
    ).toBe("10h 35m");

    const hours = [
      { time: "2026-12-03T00:00:00.000Z" },
      { time: "2026-12-03T06:00:00.000Z" },
      { time: "2026-12-03T07:00:00.000Z" },
    ];
    const sliced = selectUpcomingHours(hours, 2, new Date("2026-12-03T06:15:00.000Z"));
    expect(sliced.map((h) => h.time)).toEqual([
      "2026-12-03T06:00:00.000Z",
      "2026-12-03T07:00:00.000Z",
    ]);
  });
});
