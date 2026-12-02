import { describe, expect, it } from "vitest";
import {
  isValidCoordinates,
  mapOpenMeteoSnapshot,
  parseOpenMeteoIso,
} from "../src/index.js";

describe("Open-Meteo shared mapper", () => {
  it("converts wall-clock timestamps using utc_offset_seconds and preserves Z timestamps", () => {
    expect(parseOpenMeteoIso("2026-12-03T10:30", 19800)).toBe("2026-12-03T05:00:00.000Z");
    expect(parseOpenMeteoIso("2026-12-03T05:30:00Z", 19800)).toBe("2026-12-03T05:30:00.000Z");
  });

  it("validates coordinate ranges and rejects NaN / out-of-bounds", () => {
    expect(isValidCoordinates(28.6139, 77.209)).toBe(true);
    expect(isValidCoordinates(91, 77)).toBe(false);
    expect(isValidCoordinates(28, -181)).toBe(false);
    expect(isValidCoordinates(Number.NaN, 77)).toBe(false);
  });

  it("maps hourly visibility in meters to visibilityKm, converts sunrise/sunset, and handles normal calm weather with zero alerts", () => {
    const snap = mapOpenMeteoSnapshot({
      location: {
        id: "in-delhi",
        name: "New Delhi",
        country: "IN",
        point: { lat: 28.6139, lon: 77.209 },
      },
      fetchedAt: "2026-12-03T05:05:00.000Z",
      forecast: {
        utc_offset_seconds: 19800,
        current: {
          time: "2026-12-03T10:30",
          temperature_2m: 23.4,
          apparent_temperature: 22.8,
          relative_humidity_2m: 54,
          wind_speed_10m: 9.2,
          wind_direction_10m: 310,
          pressure_msl: 1016.4,
          cloud_cover: 12,
          precipitation: 0,
          weather_code: 1,
          is_day: 1,
        },
        hourly: {
          time: ["2026-12-03T10:00", "2026-12-03T11:00"],
          temperature_2m: [22.9, 24.1],
          apparent_temperature: [22.1, null],
          relative_humidity_2m: [56, 52],
          wind_speed_10m: [8.5, 9.8],
          precipitation: [0, 0],
          precipitation_probability: [0, 5],
          weather_code: [1, 1],
          uv_index: [4.2, 5.1],
          visibility: [12400, 14000],
          is_day: [1, 1],
        },
        daily: {
          time: ["2026-12-03"],
          temperature_2m_min: [12.1],
          temperature_2m_max: [25.6],
          sunrise: ["2026-12-03T06:58"],
          sunset: ["2026-12-03T17:24"],
          precipitation_sum: [0],
          precipitation_probability_max: [5],
          weather_code: [1],
          uv_index_max: [5.4],
          wind_speed_10m_max: [12],
        },
      },
      airQuality: {
        current: { us_aqi: 145, pm2_5: 53.2, pm10: 78.1 },
      },
    });

    expect(snap.current.observedAt).toBe("2026-12-03T05:00:00.000Z");
    expect(snap.current.visibilityKm).toBe(12.4);
    expect(snap.uvIndexCurrent).toBe(4.2);
    expect(snap.daily[0]?.sunrise).toBe("2026-12-03T01:28:00.000Z");
    expect(snap.daily[0]?.sunset).toBe("2026-12-03T11:54:00.000Z");
    expect(snap.hourly[1]?.feelsLikeC).toBeUndefined();
    expect(snap.airQuality?.category).toBe("Unhealthy for sensitive groups");
    expect(snap.alerts).toEqual([]);
  });

  it("derives real threshold alerts only during extreme meteorological events", () => {
    const snap = mapOpenMeteoSnapshot({
      location: {
        id: "in-mumbai",
        name: "Mumbai",
        state: "Maharashtra",
        country: "IN",
        point: { lat: 19.076, lon: 72.8777 },
      },
      forecast: {
        utc_offset_seconds: 19800,
        current: {
          time: "2026-07-20T14:00",
          temperature_2m: 27,
          weather_code: 96,
          precipitation: 22,
          wind_speed_10m: 58,
          is_day: 1,
        },
        hourly: {
          time: ["2026-07-20T14:00"],
          temperature_2m: [27],
          weather_code: [96],
          visibility: [3200],
        },
        daily: {
          time: ["2026-07-20"],
          temperature_2m_min: [24],
          temperature_2m_max: [29],
          precipitation_sum: [92],
          weather_code: [96],
        },
      },
    });

    expect(snap.alerts.map((a) => a.title)).toContain("Severe thunderstorm with hail");
    expect(snap.alerts.map((a) => a.title)).toContain("Heavy rainfall advisory");
    expect(snap.alerts.map((a) => a.title)).toContain("High wind advisory");
  });
});
