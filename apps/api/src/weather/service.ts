import {
  NamedLocationSchema,
  type NamedLocation,
  type WeatherSnapshot,
} from "@mausam/shared";
import { CACHE_TTL_MS, type CacheStore } from "../lib/cache.js";
import { gridKey } from "../weather/codes.js";
import type { WeatherProvider } from "../weather/types.js";

export class CachedWeatherService {
  private readonly inFlight = new Map<string, Promise<WeatherSnapshot>>();

  constructor(
    private readonly provider: WeatherProvider,
    private readonly cache: CacheStore,
  ) {}

  async getSnapshot(location: NamedLocation): Promise<WeatherSnapshot> {
    const key = `weather:${gridKey(location.point.lat, location.point.lon)}:${this.provider.id}`;
    const cached = await this.cache.get(key);
    if (cached !== undefined) return cached as WeatherSnapshot;

    const existing = this.inFlight.get(key);
    if (existing) return existing;

    const request = (async () => {
      try {
        const fresh = await this.provider.fetchSnapshot(location);
        await this.cache.set(key, fresh, CACHE_TTL_MS.snapshot);
        return fresh;
      } finally {
        this.inFlight.delete(key);
      }
    })();

    this.inFlight.set(key, request);
    return request;
  }
}

export function locationFromQuery(
  lat: number,
  lon: number,
  name?: string,
): NamedLocation {
  return NamedLocationSchema.parse({
    id: `query-${lat.toFixed(4)}-${lon.toFixed(4)}`,
    name: name ?? `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
    country: "IN",
    point: { lat, lon },
  });
}
