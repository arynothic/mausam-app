import {
  nearestIndiaSeed,
  searchIndiaSeeds,
  type NamedLocation,
  NamedLocationSchema,
} from "@mausam/shared";
import { CACHE_TTL_MS, type CacheStore } from "../lib/cache.js";
import type { WeatherProviderOptions } from "../weather/types.js";

interface OpenMeteoGeocodeResult {
  results?: {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country_code?: string;
    admin1?: string;
    admin2?: string;
  }[];
}

interface BigDataCloudReverseResult {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryCode?: string;
}

function nonEmpty(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

function seedToNamed(seed: ReturnType<typeof searchIndiaSeeds>[number]): NamedLocation {
  return NamedLocationSchema.parse({
    id: seed.id,
    name: seed.name,
    district: seed.district,
    state: seed.state,
    country: "IN",
    point: { lat: seed.lat, lon: seed.lon },
  });
}

export class LocationSearchService {
  private readonly fetchImpl: typeof fetch;
  private readonly cache?: CacheStore;

  constructor(options?: WeatherProviderOptions, cache?: CacheStore) {
    this.fetchImpl = options?.fetchImpl ?? fetch;
    this.cache = cache;
  }

  async search(query: string, limit: number): Promise<NamedLocation[]> {
    const seeds = searchIndiaSeeds(query, limit).map(seedToNamed);
    const remote = await this.fetchOpenMeteo(query, limit);
    const merged = [...seeds];
    for (const loc of remote) {
      if (!merged.some((m) => m.id === loc.id)) merged.push(loc);
    }
    return merged.slice(0, limit);
  }

  /**
   * Reverse-geocode coordinates into a `NamedLocation`, caching by ~1 km grid cell
   * and falling back to the nearest India seed city when offline.
   */
  async reverse(lat: number, lon: number): Promise<NamedLocation> {
    const roundedLat = Math.round(lat * 100) / 100;
    const roundedLon = Math.round(lon * 100) / 100;
    const cacheKey = `reverse:${String(roundedLat)}:${String(roundedLon)}`;
    if (this.cache) {
      const cached = await this.cache.get(cacheKey);
      if (cached) {
        const parsed = NamedLocationSchema.safeParse(cached);
        if (parsed.success) return { ...parsed.data, point: { lat, lon } };
      }
    }

    const remote = await this.fetchReverseGeocode(lat, lon);
    if (remote) {
      if (this.cache) {
        await this.cache.set(cacheKey, remote, CACHE_TTL_MS.geocode);
      }
      return remote;
    }

    const near = nearestIndiaSeed(lat, lon);
    if (near) {
      return NamedLocationSchema.parse({
        id: "current-location",
        name: near.seed.name,
        district: near.seed.district,
        state: near.seed.state,
        country: "IN",
        point: { lat, lon },
      });
    }

    const latDir = lat >= 0 ? "N" : "S";
    const lonDir = lon >= 0 ? "E" : "W";
    return NamedLocationSchema.parse({
      id: "current-location",
      name: `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`,
      country: "IN",
      point: { lat, lon },
    });
  }

  private async fetchReverseGeocode(lat: number, lon: number): Promise<NamedLocation | null> {
    const url = new URL("https://api.bigdatacloud.net/data/reverse-geocode-client");
    url.searchParams.set("latitude", String(lat));
    url.searchParams.set("longitude", String(lon));
    url.searchParams.set("localityLanguage", "en");

    try {
      const res = await this.fetchImpl(url, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) return null;
      const json = (await res.json()) as BigDataCloudReverseResult;
      const city = nonEmpty(json.city);
      const locality = nonEmpty(json.locality);
      const state = nonEmpty(json.principalSubdivision);
      const name = city ?? locality ?? state;
      if (!name) return null;
      const district = locality && city && locality !== city ? locality : undefined;
      return NamedLocationSchema.parse({
        id: "current-location",
        name,
        district,
        state,
        country: nonEmpty(json.countryCode) ?? "IN",
        point: { lat, lon },
      });
    } catch {
      return null;
    }
  }

  private async fetchOpenMeteo(query: string, limit: number): Promise<NamedLocation[]> {
    const normalized = query.trim().toLowerCase();
    const cacheKey = `geocode:${normalized}:${String(limit)}`;
    if (this.cache) {
      const cached = await this.cache.get(cacheKey);
      if (Array.isArray(cached)) {
        return cached as NamedLocation[];
      }
    }

    const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
    url.searchParams.set("name", query);
    url.searchParams.set("count", String(limit));
    url.searchParams.set("language", "en");
    url.searchParams.set("countryCode", "IN");

    try {
      const res = await this.fetchImpl(url, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) return [];
      const json = (await res.json()) as OpenMeteoGeocodeResult;
      const parsed = (json.results ?? []).map((r) =>
        NamedLocationSchema.parse({
          id: `om-${String(r.id)}`,
          name: r.name,
          district: r.admin2,
          state: r.admin1,
          country: r.country_code ?? "IN",
          point: { lat: r.latitude, lon: r.longitude },
        }),
      );
      if (this.cache) {
        await this.cache.set(cacheKey, parsed, CACHE_TTL_MS.geocode);
      }
      return parsed;
    } catch {
      return [];
    }
  }
}
