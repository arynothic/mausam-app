import { describe, expect, it, vi } from "vitest";
import { MemoryCacheStore } from "../src/lib/cache.js";
import { LocationSearchService } from "../src/geocoding/locations.js";
import { OpenMeteoWeatherProvider } from "../src/weather/open-meteo.js";

describe("MemoryCacheStore", () => {
  it("expires entries after TTL and evicts oldest beyond maxEntries", async () => {
    const cache = new MemoryCacheStore(2);
    await cache.set("a", 1, 5000);
    await cache.set("b", 2, 5000);
    expect(await cache.get("a")).toBe(1); // refreshes "a", so "b" is oldest
    await cache.set("c", 3, 5000);

    expect(cache.size).toBe(2);
    expect(await cache.get("b")).toBeUndefined();
    expect(await cache.get("a")).toBe(1);
    expect(await cache.get("c")).toBe(3);

    await cache.set("expired", "x", -1);
    expect(await cache.get("expired")).toBeUndefined();
  });
});

describe("OpenMeteoWeatherProvider", () => {
  it("parses forecast and degrades gracefully if air-quality fetch rejects", async () => {
    const fetchMock = vi.fn<typeof fetch>((input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("air-quality")) {
        return Promise.reject(new Error("AQ upstream down"));
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            current: {
              time: "2026-12-01T10:00:00Z",
              temperature_2m: 26,
              apparent_temperature: 27,
              relative_humidity_2m: 50,
              wind_speed_10m: 11,
              weather_code: 1,
              is_day: 1,
            },
            hourly: {
              time: ["2026-12-01T10:00:00Z"],
              temperature_2m: [26],
              weather_code: [1],
              uv_index: [4],
              is_day: [1],
            },
            daily: {
              time: ["2026-12-01"],
              temperature_2m_max: [29],
              temperature_2m_min: [16],
              weather_code: [1],
            },
          }),
          { status: 200 },
        ),
      );
    });

    const provider = new OpenMeteoWeatherProvider({ fetchImpl: fetchMock });
    const snapshot = await provider.fetchSnapshot({
      id: "delhi",
      name: "Delhi",
      country: "IN",
      point: { lat: 28.61, lon: 77.21 },
    });

    expect(snapshot.provider).toBe("openmeteo");
    expect(snapshot.current.temperatureC).toBe(26);
    expect(snapshot.airQuality).toBeUndefined();
    expect(snapshot.uvIndexCurrent).toBe(4);
  });
});

describe("LocationSearchService", () => {
  it("caches remote Open-Meteo geocoding responses", async () => {
    const fetchMock = vi.fn<typeof fetch>(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            results: [
              {
                id: 123,
                name: "Shimla",
                latitude: 31.1048,
                longitude: 77.1734,
                country_code: "IN",
                admin1: "Himachal Pradesh",
              },
            ],
          }),
          { status: 200 },
        ),
      ),
    );

    const cache = new MemoryCacheStore();
    const service = new LocationSearchService({ fetchImpl: fetchMock }, cache);

    const first = await service.search("shimla", 5);
    const second = await service.search("  SHIMLA ", 5);

    expect(first.some((l) => l.name === "Shimla")).toBe(true);
    expect(second).toEqual(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("reverse-geocodes coordinates, caches by grid cell, and falls back to nearest India seed", async () => {
    const fetchMock = vi.fn<typeof fetch>(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            city: "Gurugram",
            locality: "DLF Phase 3",
            principalSubdivision: "Haryana",
            countryCode: "IN",
          }),
          { status: 200 },
        ),
      ),
    );
    const cache = new MemoryCacheStore();
    const service = new LocationSearchService({ fetchImpl: fetchMock }, cache);

    const first = await service.reverse(28.491, 77.091);
    const second = await service.reverse(28.493, 77.094);
    expect(first.id).toBe("current-location");
    expect(first.name).toBe("Gurugram");
    expect(first.state).toBe("Haryana");
    expect(second.point).toEqual({ lat: 28.493, lon: 77.094 });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const offlineService = new LocationSearchService({
      fetchImpl: () => Promise.reject(new Error("offline")),
    });
    const fallback = await offlineService.reverse(28.6139, 77.209);
    expect(fallback.id).toBe("current-location");
    expect(fallback.name).toBe("New Delhi");
  });
});
