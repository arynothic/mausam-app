import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NamedLocation } from "@mausam/shared";
import type * as OpenMeteoClientModule from "@/services/openMeteoClient";

const { apiMocks, openMeteoMocks } = vi.hoisted(() => ({
  apiMocks: {
    fetchWeather: vi.fn(),
    isTunnelWithoutPublicApiUrl: vi.fn(() => false),
    putProfile: vi.fn(),
    searchLocations: vi.fn(),
  },
  openMeteoMocks: {
    fetchOpenMeteoSnapshot: vi.fn(),
    searchOpenMeteoLocations: vi.fn(),
  },
}));

vi.mock("@/lib/api", () => apiMocks);
vi.mock("@/services/openMeteoClient", async (importOriginal) => {
  const actual = await importOriginal<typeof OpenMeteoClientModule>();
  return {
    ...actual,
    fetchOpenMeteoSnapshot: openMeteoMocks.fetchOpenMeteoSnapshot,
    searchOpenMeteoLocations: openMeteoMocks.searchOpenMeteoLocations,
  };
});

import {
  fetchWeatherForLocation,
  searchWeatherLocations,
  WeatherServiceError,
} from "./weatherService";

const MUMBAI: NamedLocation = {
  id: "in-mumbai",
  name: "Mumbai",
  state: "Maharashtra",
  country: "IN",
  point: { lat: 19.076, lon: 72.8777 },
};

const SAMPLE_SNAPSHOT = {
  fetchedAt: "2026-12-03T05:00:00.000Z",
  location: MUMBAI,
  provider: "openmeteo" as const,
  current: {
    observedAt: "2026-12-03T05:00:00.000Z",
    temperatureC: 30,
    weatherCode: 1,
    conditionText: "Mainly clear",
    isDay: true,
  },
  hourly: [],
  daily: [],
  alerts: [],
};

describe("weatherService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiMocks.isTunnelWithoutPublicApiUrl.mockReturnValue(false);
  });

  it("rejects out-of-range coordinates with INVALID_COORDINATES before making requests", async () => {
    await expect(
      fetchWeatherForLocation({ ...MUMBAI, point: { lat: 120, lon: 72.8 } }),
    ).rejects.toMatchObject({
      code: "INVALID_COORDINATES",
    });
    expect(apiMocks.fetchWeather).not.toHaveBeenCalled();
    expect(openMeteoMocks.fetchOpenMeteoSnapshot).not.toHaveBeenCalled();
  });

  it("deduplicates concurrent weather fetches for the same location", async () => {
    let resolveFn!: (v: typeof SAMPLE_SNAPSHOT) => void;
    apiMocks.fetchWeather.mockReturnValue(
      new Promise((resolve) => {
        resolveFn = resolve;
      }),
    );

    const p1 = fetchWeatherForLocation(MUMBAI);
    const p2 = fetchWeatherForLocation(MUMBAI);
    expect(apiMocks.fetchWeather).toHaveBeenCalledTimes(1);

    resolveFn(SAMPLE_SNAPSHOT);
    const [r1, r2] = await Promise.all([p1, p2]);
    expect(r1.current.temperatureC).toBe(30);
    expect(r2.location.id).toBe("in-mumbai");
  });

  it("skips unreachable local/emulator API URL on tunnel and uses direct Open-Meteo", async () => {
    apiMocks.isTunnelWithoutPublicApiUrl.mockReturnValue(true);
    openMeteoMocks.fetchOpenMeteoSnapshot.mockResolvedValue(SAMPLE_SNAPSHOT);

    const result = await fetchWeatherForLocation(MUMBAI);
    expect(apiMocks.fetchWeather).not.toHaveBeenCalled();
    expect(openMeteoMocks.fetchOpenMeteoSnapshot).toHaveBeenCalledWith(MUMBAI);
    expect(result.current.temperatureC).toBe(30);
  });

  it("falls back to direct Open-Meteo when local API fails with a network error", async () => {
    apiMocks.fetchWeather.mockRejectedValue(new Error("Network request failed"));
    openMeteoMocks.fetchOpenMeteoSnapshot.mockResolvedValue(SAMPLE_SNAPSHOT);

    const result = await fetchWeatherForLocation(MUMBAI);
    expect(apiMocks.fetchWeather).toHaveBeenCalledTimes(1);
    expect(openMeteoMocks.fetchOpenMeteoSnapshot).toHaveBeenCalledTimes(1);
    expect(result.provider).toBe("openmeteo");
  });

  it("propagates WeatherServiceError when both API and Open-Meteo fail", async () => {
    apiMocks.isTunnelWithoutPublicApiUrl.mockReturnValue(true);
    openMeteoMocks.fetchOpenMeteoSnapshot.mockRejectedValue(
      new WeatherServiceError("NETWORK_ERROR", "No internet"),
    );

    await expect(fetchWeatherForLocation(MUMBAI)).rejects.toMatchObject({
      code: "NETWORK_ERROR",
    });
  });

  it("searches locations via direct Open-Meteo fallback when API is unreachable", async () => {
    apiMocks.isTunnelWithoutPublicApiUrl.mockReturnValue(true);
    openMeteoMocks.searchOpenMeteoLocations.mockResolvedValue([MUMBAI]);

    const hits = await searchWeatherLocations("mumbai");
    expect(hits).toHaveLength(1);
    expect(hits[0]?.name).toBe("Mumbai");
  });
});
