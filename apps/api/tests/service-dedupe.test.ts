import { describe, expect, it, vi } from "vitest";
import { MemoryCacheStore } from "../src/lib/cache.js";
import { createWeatherProvider } from "../src/weather/factory.js";
import { CachedWeatherService } from "../src/weather/service.js";
import type { WeatherProvider } from "../src/weather/types.js";

const DELHI = {
  id: "in-delhi",
  name: "New Delhi",
  country: "IN",
  point: { lat: 28.6139, lon: 77.209 },
};

describe("CachedWeatherService singleflight & real provider wiring", () => {
  it("deduplicates concurrent in-flight upstream requests for the same grid", async () => {
    let calls = 0;
    const provider: WeatherProvider = {
      id: "openmeteo",
      async fetchSnapshot(location) {
        calls += 1;
        await new Promise((r) => setTimeout(r, 25));
        return {
          fetchedAt: "2026-12-03T05:00:00.000Z",
          location,
          provider: "openmeteo",
          current: {
            observedAt: "2026-12-03T05:00:00.000Z",
            temperatureC: 24,
            weatherCode: 0,
            conditionText: "Clear sky",
            isDay: true,
          },
          hourly: [],
          daily: [],
          alerts: [],
        };
      },
    };

    const service = new CachedWeatherService(provider, new MemoryCacheStore());
    const [a, b] = await Promise.all([service.getSnapshot(DELHI), service.getSnapshot(DELHI)]);
    expect(calls).toBe(1);
    expect(a.current.temperatureC).toBe(24);
    expect(b.current.temperatureC).toBe(24);
  });

  it("wires WEATHER_PROVIDER=imd to real Open-Meteo fetch instead of mock sine waves", async () => {
    const fetchMock = vi.fn().mockImplementation((url: URL | string) => {
      const s = String(url);
      if (s.includes("air-quality")) {
        return Promise.resolve(
          new Response(JSON.stringify({ current: { us_aqi: 92, pm2_5: 31, pm10: 54 } }), {
            status: 200,
          }),
        );
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            utc_offset_seconds: 19800,
            current: {
              time: "2026-12-03T10:30",
              temperature_2m: 26.5,
              weather_code: 2,
              is_day: 1,
            },
            hourly: {
              time: ["2026-12-03T10:00"],
              temperature_2m: [26.5],
              weather_code: [2],
              visibility: [10000],
            },
            daily: {
              time: ["2026-12-03"],
              temperature_2m_min: [14],
              temperature_2m_max: [27],
              weather_code: [2],
            },
          }),
          { status: 200 },
        ),
      );
    });

    const provider = createWeatherProvider({ WEATHER_PROVIDER: "imd" }, { fetchImpl: fetchMock });
    const snap = await provider.fetchSnapshot(DELHI);
    expect(fetchMock).toHaveBeenCalled();
    expect(snap.provider).toBe("imd");
    expect(snap.current.temperatureC).toBe(26.5);
  });
});
