import { describe, expect, it, vi } from "vitest";

vi.mock("lucide-react-native", () => ({
  Cloud: "Cloud",
  CloudFog: "CloudFog",
  CloudLightning: "CloudLightning",
  CloudRain: "CloudRain",
  CloudSnow: "CloudSnow",
  CloudSun: "CloudSun",
  Moon: "Moon",
  Sun: "Sun",
}));

import {
  convertTemp,
  formatDayLabel,
  formatSpeed,
  formatTemp,
  getWeatherIcon,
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
    expect(getWeatherIcon(3, true)).toBe("Cloud");
    expect(getWeatherIcon(45, true)).toBe("CloudFog");
    expect(getWeatherIcon(63, true)).toBe("CloudRain");
    expect(getWeatherIcon(73, true)).toBe("CloudSnow");
    expect(getWeatherIcon(95, true)).toBe("CloudLightning");
  });
});
