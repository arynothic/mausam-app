import { describe, expect, it } from "vitest";
import { isDrizzleCode, resolveWeatherConditionKind } from "./weatherCondition";

describe("resolveWeatherConditionKind", () => {
  it("maps every WMO range into one of the seven weather illustration archetypes", () => {
    expect(resolveWeatherConditionKind(0)).toBe("clear");
    expect(resolveWeatherConditionKind(1)).toBe("partly_cloudy");
    expect(resolveWeatherConditionKind(2)).toBe("partly_cloudy");
    expect(resolveWeatherConditionKind(3)).toBe("cloudy");
    expect(resolveWeatherConditionKind(45)).toBe("fog");
    expect(resolveWeatherConditionKind(48)).toBe("fog");
    expect(resolveWeatherConditionKind(51)).toBe("rain");
    expect(resolveWeatherConditionKind(63)).toBe("rain");
    expect(resolveWeatherConditionKind(82)).toBe("rain");
    expect(resolveWeatherConditionKind(71)).toBe("snow");
    expect(resolveWeatherConditionKind(86)).toBe("snow");
    expect(resolveWeatherConditionKind(95)).toBe("thunderstorm");
    expect(resolveWeatherConditionKind(99)).toBe("thunderstorm");
  });

  it("distinguishes light drizzle from heavier rain codes", () => {
    expect(isDrizzleCode(51)).toBe(true);
    expect(isDrizzleCode(55)).toBe(true);
    expect(isDrizzleCode(63)).toBe(false);
    expect(isDrizzleCode(80)).toBe(false);
  });
});
