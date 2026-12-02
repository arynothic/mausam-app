import {
  isValidCoordinates,
  type NamedLocation,
  type UserProfile,
  type WeatherSnapshot,
} from "@mausam/shared";
import {
  fetchWeather as fetchApiWeather,
  isTunnelWithoutPublicApiUrl,
  putProfile as putApiProfile,
  searchLocations as searchApiLocations,
} from "@/lib/api";
import {
  classifyWeatherError,
  fetchOpenMeteoSnapshot,
  searchOpenMeteoLocations,
  WeatherServiceError,
} from "@/services/openMeteoClient";

const inFlightSnapshots = new Map<string, Promise<WeatherSnapshot>>();
const inFlightSearches = new Map<string, Promise<NamedLocation[]>>();

function snapshotRequestKey(location: NamedLocation): string {
  return `${location.id}:${location.point.lat.toFixed(3)}:${location.point.lon.toFixed(3)}`;
}

export async function fetchWeatherForLocation(
  location: NamedLocation,
): Promise<WeatherSnapshot> {
  const { lat, lon } = location.point;
  if (!isValidCoordinates(lat, lon)) {
    throw new WeatherServiceError(
      "INVALID_COORDINATES",
      `Invalid location coordinates (${String(lat)}, ${String(lon)})`,
    );
  }

  const key = snapshotRequestKey(location);
  const existing = inFlightSnapshots.get(key);
  if (existing) {
    return existing;
  }

  const request = (async () => {
    try {
      if (!isTunnelWithoutPublicApiUrl()) {
        try {
          const snapshot = await fetchApiWeather(lat, lon, location.name);
          return { ...snapshot, location };
        } catch (apiErr) {
          const classified = classifyWeatherError(apiErr);
          if (classified.code === "INVALID_COORDINATES") {
            throw classified;
          }
          // Fall through to direct Open-Meteo HTTPS if local/LAN Fastify API is unreachable.
        }
      }
      return await fetchOpenMeteoSnapshot(location);
    } catch (err) {
      throw classifyWeatherError(err);
    } finally {
      inFlightSnapshots.delete(key);
    }
  })();

  inFlightSnapshots.set(key, request);
  return request;
}

export async function searchWeatherLocations(
  query: string,
  limit = 10,
): Promise<NamedLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const key = `${trimmed.toLowerCase()}:${String(limit)}`;
  const existing = inFlightSearches.get(key);
  if (existing) {
    return existing;
  }

  const request = (async () => {
    try {
      if (!isTunnelWithoutPublicApiUrl()) {
        try {
          const data = await searchApiLocations(trimmed, limit);
          if (data.locations.length > 0) {
            return data.locations;
          }
        } catch {
          // Fall through to direct Open-Meteo geocoding + local India seed matching.
        }
      }
      return await searchOpenMeteoLocations(trimmed, limit);
    } catch (err) {
      throw classifyWeatherError(err);
    } finally {
      inFlightSearches.delete(key);
    }
  })();

  inFlightSearches.set(key, request);
  return request;
}

export async function syncProfileToBackend(profile: UserProfile): Promise<void> {
  if (isTunnelWithoutPublicApiUrl()) return;
  try {
    await putApiProfile(profile);
  } catch {
    // Profile persistence is local-first; ignore offline/local-backend failures silently.
  }
}

export { WeatherServiceError, classifyWeatherError };
export type { WeatherServiceErrorCode } from "@/services/openMeteoClient";
