import {
  buildOpenMeteoAirQualityUrl,
  buildOpenMeteoForecastUrl,
  mapOpenMeteoSnapshot,
  type NamedLocation,
  type OpenMeteoAirQualityJson,
  type OpenMeteoForecastJson,
  type WeatherSnapshot,
} from "@mausam/shared";
import type { WeatherProvider, WeatherProviderOptions } from "./types.js";

export class OpenMeteoWeatherProvider implements WeatherProvider {
  readonly id = "openmeteo" as const;
  private readonly fetchImpl: typeof fetch;

  constructor(options?: WeatherProviderOptions) {
    this.fetchImpl = options?.fetchImpl ?? fetch;
  }

  async fetchSnapshot(location: NamedLocation): Promise<WeatherSnapshot> {
    const { lat, lon } = location.point;
    const forecastUrl = new URL(buildOpenMeteoForecastUrl(lat, lon));
    const aqUrl = new URL(buildOpenMeteoAirQualityUrl(lat, lon));

    const [forecastRes, aqRes] = await Promise.all([
      this.fetchImpl(forecastUrl, { signal: AbortSignal.timeout(10_000) }),
      this.fetchImpl(aqUrl, { signal: AbortSignal.timeout(10_000) }).catch(() => undefined),
    ]);

    if (!forecastRes.ok) {
      throw new Error(`Open-Meteo forecast failed: ${String(forecastRes.status)}`);
    }

    const forecast = (await forecastRes.json()) as OpenMeteoForecastJson;
    const aqJson = aqRes?.ok ? ((await aqRes.json()) as OpenMeteoAirQualityJson) : undefined;

    return mapOpenMeteoSnapshot({
      location,
      forecast,
      airQuality: aqJson,
      provider: this.id,
    });
  }
}
