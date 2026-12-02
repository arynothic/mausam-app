import {
  buildOpenMeteoAirQualityUrl,
  buildOpenMeteoForecastUrl,
  buildOpenMeteoGeocodingUrl,
  isValidCoordinates,
  mapOpenMeteoGeocodeResults,
  mapOpenMeteoSnapshot,
  NamedLocationSchema,
  searchIndiaSeeds,
  type NamedLocation,
  type OpenMeteoAirQualityJson,
  type OpenMeteoForecastJson,
  type OpenMeteoGeocodeJson,
  type WeatherSnapshot,
} from "@mausam/shared";

export type WeatherServiceErrorCode =
  | "INVALID_COORDINATES"
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "UPSTREAM_ERROR";

export class WeatherServiceError extends Error {
  readonly code: WeatherServiceErrorCode;

  constructor(code: WeatherServiceErrorCode, message: string, cause?: unknown) {
    super(message);
    this.name = "WeatherServiceError";
    this.code = code;
    if (cause !== undefined) {
      (this as { cause?: unknown }).cause = cause;
    }
  }
}

export function classifyWeatherError(err: unknown): WeatherServiceError {
  if (err instanceof WeatherServiceError) return err;
  const msg = err instanceof Error ? err.message : String(err);
  if (err instanceof Error && err.name === "AbortError") {
    return new WeatherServiceError("TIMEOUT", "Weather request timed out", err);
  }
  if (/timed out|timeout|aborted/i.test(msg)) {
    return new WeatherServiceError("TIMEOUT", msg, err);
  }
  if (/invalid coordinates|out of range|nan/i.test(msg)) {
    return new WeatherServiceError("INVALID_COORDINATES", msg, err);
  }
  if (/failed \(\d{3}\)|open-meteo.*failed:\s*\d{3}|missing current/i.test(msg)) {
    return new WeatherServiceError("UPSTREAM_ERROR", msg, err);
  }
  return new WeatherServiceError("NETWORK_ERROR", msg || "Network error fetching weather", err);
}

async function fetchWithTimeout(
  url: string,
  timeoutMs: number,
  fetchImpl: typeof fetch,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);
  try {
    return await fetchImpl(url, { signal: controller.signal });
  } catch (err) {
    throw classifyWeatherError(err);
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchOpenMeteoSnapshot(
  location: NamedLocation,
  options?: { timeoutMs?: number; fetchImpl?: typeof fetch },
): Promise<WeatherSnapshot> {
  const { lat, lon } = location.point;
  if (!isValidCoordinates(lat, lon)) {
    throw new WeatherServiceError(
      "INVALID_COORDINATES",
      `Coordinates out of valid range: (${String(lat)}, ${String(lon)})`,
    );
  }

  const timeoutMs = options?.timeoutMs ?? 10_000;
  const fetchImpl = options?.fetchImpl ?? fetch;
  const forecastUrl = buildOpenMeteoForecastUrl(lat, lon);
  const aqUrl = buildOpenMeteoAirQualityUrl(lat, lon);

  const [forecastRes, aqRes] = await Promise.all([
    fetchWithTimeout(forecastUrl, timeoutMs, fetchImpl),
    fetchWithTimeout(aqUrl, timeoutMs, fetchImpl).catch(() => undefined),
  ]);

  if (!forecastRes.ok) {
    throw new WeatherServiceError(
      "UPSTREAM_ERROR",
      `Open-Meteo forecast failed (${String(forecastRes.status)})`,
    );
  }

  const forecast = (await forecastRes.json()) as OpenMeteoForecastJson;
  const aqJson = aqRes?.ok ? ((await aqRes.json()) as OpenMeteoAirQualityJson) : undefined;

  return mapOpenMeteoSnapshot({
    location,
    forecast,
    airQuality: aqJson,
    provider: "openmeteo",
  });
}

export async function searchOpenMeteoLocations(
  query: string,
  limit = 10,
  options?: { timeoutMs?: number; fetchImpl?: typeof fetch },
): Promise<NamedLocation[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const seeds: NamedLocation[] = searchIndiaSeeds(trimmed, limit).map((seed) =>
    NamedLocationSchema.parse({
      id: seed.id,
      name: seed.name,
      district: seed.district,
      state: seed.state,
      country: "IN",
      point: { lat: seed.lat, lon: seed.lon },
    }),
  );

  const timeoutMs = options?.timeoutMs ?? 6000;
  const fetchImpl = options?.fetchImpl ?? fetch;
  const url = buildOpenMeteoGeocodingUrl(trimmed, limit);

  let remote: NamedLocation[] = [];
  let remoteError: WeatherServiceError | null = null;
  try {
    const res = await fetchWithTimeout(url, timeoutMs, fetchImpl);
    if (!res.ok) {
      remoteError = new WeatherServiceError(
        "UPSTREAM_ERROR",
        `Open-Meteo geocoding failed (${String(res.status)})`,
      );
    } else {
      const json = (await res.json()) as OpenMeteoGeocodeJson;
      remote = mapOpenMeteoGeocodeResults(json);
    }
  } catch (err) {
    remoteError = classifyWeatherError(err);
  }

  const prioritizedRemote = [
    ...remote.filter((loc) => loc.country === "IN"),
    ...remote.filter((loc) => loc.country !== "IN"),
  ];

  const merged = [...seeds];
  for (const loc of prioritizedRemote) {
    if (!merged.some((m) => m.id === loc.id)) {
      merged.push(loc);
    }
  }

  if (merged.length === 0 && remoteError) {
    throw remoteError;
  }

  return merged.slice(0, limit);
}
