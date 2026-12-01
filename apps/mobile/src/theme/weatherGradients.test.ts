import { describe, expect, it } from "vitest";
import {
  defaultWeatherMood,
  deriveWeatherMood,
  getWeatherGradient,
  weatherGradients,
  weatherGradientsDark,
} from "./weatherGradients";

describe("weatherGradients", () => {
  it("derives mood from WMO weather codes, temperature extremes, and day/night", () => {
    expect(deriveWeatherMood(95, true, 28)).toBe("storm");
    expect(deriveWeatherMood(61, true, 24)).toBe("rain");
    expect(deriveWeatherMood(80, false, 22)).toBe("rain");
    expect(deriveWeatherMood(45, true, 18)).toBe("fog");
    expect(deriveWeatherMood(2, true, 25)).toBe("cloudy");
    expect(deriveWeatherMood(0, true, 40)).toBe("heat");
    expect(deriveWeatherMood(0, true, 8)).toBe("cold");
    expect(deriveWeatherMood(0, true, 24)).toBe("clear_day");
    expect(deriveWeatherMood(0, false, 24)).toBe("clear_night");
    expect(defaultWeatherMood(true)).toBe("clear_day");
    expect(defaultWeatherMood(false)).toBe("clear_night");
  });

  it("returns light and dark gradient stops for every mood", () => {
    expect(getWeatherGradient("clear_day", "light")).toEqual(weatherGradients.clear_day);
    expect(getWeatherGradient("clear_day", "dark")).toEqual(weatherGradientsDark.clear_day);
    expect(getWeatherGradient("storm", "dark").colors).toHaveLength(3);
  });
});
