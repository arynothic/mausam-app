import {
  NamedLocationSchema,
  WeatherSnapshotSchema,
  type NamedLocation,
  type WeatherAlert,
  type WeatherSnapshot,
} from "../schemas/weather.js";

export interface OpenMeteoForecastJson {
  utc_offset_seconds?: number;
  current?: {
    time: string;
    temperature_2m: number;
    apparent_temperature?: number | null;
    relative_humidity_2m?: number | null;
    wind_speed_10m?: number | null;
    wind_direction_10m?: number | null;
    pressure_msl?: number | null;
    visibility?: number | null;
    cloud_cover?: number | null;
    precipitation?: number | null;
    weather_code: number;
    is_day: number;
  };
  hourly?: {
    time: string[];
    temperature_2m: (number | null)[];
    apparent_temperature?: (number | null)[];
    relative_humidity_2m?: (number | null)[];
    wind_speed_10m?: (number | null)[];
    precipitation?: (number | null)[];
    precipitation_probability?: (number | null)[];
    weather_code: (number | null)[];
    uv_index?: (number | null)[];
    visibility?: (number | null)[];
    is_day?: (number | null)[];
  };
  daily?: {
    time: string[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
    sunrise?: (string | null)[];
    sunset?: (string | null)[];
    precipitation_sum?: (number | null)[];
    precipitation_probability_max?: (number | null)[];
    weather_code: (number | null)[];
    uv_index_max?: (number | null)[];
    wind_speed_10m_max?: (number | null)[];
  };
}

export interface OpenMeteoAirQualityJson {
  current?: {
    us_aqi?: number | null;
    pm2_5?: number | null;
    pm10?: number | null;
  };
}

export interface OpenMeteoGeocodeJson {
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

const WMO_TEXT: Record<number, string> = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Light freezing drizzle",
  57: "Dense freezing drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Light freezing rain",
  67: "Heavy freezing rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  85: "Slight snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail",
};

export function wmoConditionText(code: number): string {
  return WMO_TEXT[code] ?? `Weather code ${String(code)}`;
}

export function isValidCoordinates(lat: number, lon: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
}

export function assertValidCoordinates(point: { lat: number; lon: number }): void {
  if (!isValidCoordinates(point.lat, point.lon)) {
    throw new Error(`Invalid coordinates: (${String(point.lat)}, ${String(point.lon)})`);
  }
}

export function gridKey(lat: number, lon: number): string {
  return `${lat.toFixed(2)}:${lon.toFixed(2)}`;
}

export function locationIdFromPoint(lat: number, lon: number): string {
  return `pt-${lat.toFixed(2)}-${lon.toFixed(2)}`;
}

export function aqiCategory(aqi: number): string {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Unhealthy for sensitive groups";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Very unhealthy";
  return "Hazardous";
}

function numOrUndefined(v: number | null | undefined): number | undefined {
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

/**
 * Open-Meteo returns offset-free wall-clock ISO timestamps when `timezone=auto`
 * alongside `utc_offset_seconds`. Convert wall-clock timestamps into exact UTC ISO instants,
 * while passing through strings that already specify `Z` or `±HH:MM`.
 */
export function parseOpenMeteoIso(raw: string, utcOffsetSeconds = 0): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("Empty Open-Meteo timestamp");
  }
  if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(trimmed)) {
    const parsed = Date.parse(trimmed);
    if (!Number.isFinite(parsed)) {
      throw new Error(`Invalid Open-Meteo timestamp: ${raw}`);
    }
    return new Date(parsed).toISOString();
  }
  const wallClockAsUtcMs = Date.parse(`${trimmed}Z`);
  if (!Number.isFinite(wallClockAsUtcMs)) {
    throw new Error(`Invalid Open-Meteo local timestamp: ${raw}`);
  }
  const offset = Number.isFinite(utcOffsetSeconds) ? utcOffsetSeconds : 0;
  return new Date(wallClockAsUtcMs - offset * 1000).toISOString();
}

function tryParseOpenMeteoIso(raw: string | null | undefined, utcOffsetSeconds: number): string | undefined {
  if (!raw) return undefined;
  try {
    return parseOpenMeteoIso(raw, utcOffsetSeconds);
  } catch {
    return undefined;
  }
}

export function buildOpenMeteoForecastUrl(lat: number, lon: number): string {
  assertValidCoordinates({ lat, lon });
  const currentFields = [
    "temperature_2m",
    "relative_humidity_2m",
    "apparent_temperature",
    "is_day",
    "precipitation",
    "weather_code",
    "cloud_cover",
    "pressure_msl",
    "wind_speed_10m",
    "wind_direction_10m",
  ].join(",");

  const hourlyFields = [
    "temperature_2m",
    "relative_humidity_2m",
    "apparent_temperature",
    "precipitation",
    "precipitation_probability",
    "weather_code",
    "wind_speed_10m",
    "uv_index",
    "visibility",
    "is_day",
  ].join(",");

  const dailyFields = [
    "weather_code",
    "temperature_2m_max",
    "temperature_2m_min",
    "sunrise",
    "sunset",
    "precipitation_sum",
    "precipitation_probability_max",
    "uv_index_max",
    "wind_speed_10m_max",
  ].join(",");

  return (
    "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${encodeURIComponent(String(lat))}` +
    `&longitude=${encodeURIComponent(String(lon))}` +
    "&timezone=auto" +
    "&forecast_days=7" +
    "&forecast_hours=48" +
    `&current=${encodeURIComponent(currentFields)}` +
    `&hourly=${encodeURIComponent(hourlyFields)}` +
    `&daily=${encodeURIComponent(dailyFields)}`
  );
}

export function buildOpenMeteoAirQualityUrl(lat: number, lon: number): string {
  assertValidCoordinates({ lat, lon });
  return (
    "https://air-quality-api.open-meteo.com/v1/air-quality" +
    `?latitude=${encodeURIComponent(String(lat))}` +
    `&longitude=${encodeURIComponent(String(lon))}` +
    `&current=${encodeURIComponent("us_aqi,pm2_5,pm10")}`
  );
}

export function buildOpenMeteoGeocodingUrl(query: string, limit = 10): string {
  return (
    "https://geocoding-api.open-meteo.com/v1/search" +
    `?name=${encodeURIComponent(query)}` +
    `&count=${encodeURIComponent(String(limit))}` +
    "&language=en"
  );
}

function findNearestHourIndex(hourlyTimesIso: string[], observedAtIso: string): number {
  if (hourlyTimesIso.length === 0) return -1;
  const targetMs = Date.parse(observedAtIso);
  let bestIdx = 0;
  let bestDiff = Infinity;
  for (let i = 0; i < hourlyTimesIso.length; i += 1) {
    const tMs = Date.parse(hourlyTimesIso[i] ?? "");
    if (!Number.isFinite(tMs)) continue;
    const diff = Math.abs(tMs - targetMs);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function deriveOpenMeteoAlerts(params: {
  location: NamedLocation;
  observedAt: string;
  currentTempC: number;
  weatherCode: number;
  precipitationMm: number;
  windSpeedKmh: number;
  todayMaxC?: number;
  todayMinC?: number;
  todayRainMm?: number;
  usAqi?: number;
  source: WeatherAlert["source"];
}): WeatherAlert[] {
  const { location, observedAt, source } = params;
  const effectiveTo = new Date(Date.parse(observedAt) + 6 * 3600_000).toISOString();
  const areas = [location.name, location.state].filter((s): s is string => Boolean(s));
  const alerts: WeatherAlert[] = [];

  if (params.weatherCode >= 95) {
    const withHail = params.weatherCode >= 96;
    alerts.push({
      id: `om-storm-${location.id}`,
      source,
      title: withHail ? "Severe thunderstorm with hail" : "Thunderstorm advisory",
      description: withHail
        ? "Observed convective storm conditions with potential hail near your location."
        : "Thunderstorm conditions detected in live weather telemetry.",
      severity: withHail ? "severe" : "warning",
      areas,
      effectiveFrom: observedAt,
      effectiveTo,
      recommendedActions: [
        "Avoid open areas and tall isolated trees",
        "Unplug sensitive electronics and stay indoors",
      ],
    });
  }

  if (
    params.weatherCode === 65 ||
    params.weatherCode === 82 ||
    params.precipitationMm >= 15 ||
    (params.todayRainMm ?? 0) >= 50
  ) {
    alerts.push({
      id: `om-rain-${location.id}`,
      source,
      title: "Heavy rainfall advisory",
      description: "High rainfall intensity increases risk of localized waterlogging.",
      severity: (params.todayRainMm ?? 0) >= 80 ? "severe" : "warning",
      areas,
      effectiveFrom: observedAt,
      effectiveTo,
      recommendedActions: [
        "Allow extra travel time and avoid flooded underpasses",
        "Keep drainage outlets clear",
      ],
    });
  }

  if (params.currentTempC >= 42 || (params.todayMaxC ?? -99) >= 44) {
    alerts.push({
      id: `om-heat-${location.id}`,
      source,
      title: "Extreme heat advisory",
      description: `Temperatures reaching ${String(Math.round(Math.max(params.currentTempC, params.todayMaxC ?? params.currentTempC)))}°C raise heat-stress risk.`,
      severity: (params.todayMaxC ?? params.currentTempC) >= 45 ? "severe" : "warning",
      areas,
      effectiveFrom: observedAt,
      effectiveTo,
      recommendedActions: [
        "Stay hydrated and avoid peak afternoon exertion",
        "Check on elderly relatives and outdoor workers",
      ],
    });
  }

  if (params.currentTempC <= 2 || (params.todayMinC ?? 99) <= 2) {
    alerts.push({
      id: `om-cold-${location.id}`,
      source,
      title: "Near-freezing cold advisory",
      description: "Temperatures near or below 2°C may cause frost and cold exposure.",
      severity: "caution",
      areas,
      effectiveFrom: observedAt,
      effectiveTo,
      recommendedActions: ["Wear insulated layers", "Protect sensitive crops and pipes"],
    });
  }

  if (params.windSpeedKmh >= 50) {
    alerts.push({
      id: `om-wind-${location.id}`,
      source,
      title: "High wind advisory",
      description: `Sustained winds around ${String(Math.round(params.windSpeedKmh))} km/h expected.`,
      severity: params.windSpeedKmh >= 70 ? "severe" : "warning",
      areas,
      effectiveFrom: observedAt,
      effectiveTo,
      recommendedActions: ["Secure loose rooftop or balcony items", "Exercise caution while driving"],
    });
  }

  if ((params.usAqi ?? 0) >= 201) {
    alerts.push({
      id: `om-aqi-${location.id}`,
      source,
      title: "Very unhealthy air quality",
      description: `Live US AQI measured at ${String(Math.round(params.usAqi ?? 0))} (${aqiCategory(params.usAqi ?? 0)}).`,
      severity: (params.usAqi ?? 0) >= 301 ? "severe" : "warning",
      areas,
      effectiveFrom: observedAt,
      effectiveTo,
      recommendedActions: [
        "Limit strenuous outdoor exercise",
        "Use a well-fitted N95 mask outdoors",
      ],
    });
  }

  return alerts;
}

export function mapOpenMeteoSnapshot(params: {
  location: NamedLocation;
  forecast: OpenMeteoForecastJson;
  airQuality?: OpenMeteoAirQualityJson;
  provider?: WeatherSnapshot["provider"];
  fetchedAt?: string;
}): WeatherSnapshot {
  const { location, forecast, airQuality } = params;
  assertValidCoordinates(location.point);

  const current = forecast.current;
  if (!current) {
    throw new Error("Open-Meteo response missing current conditions");
  }

  const offsetSeconds = forecast.utc_offset_seconds ?? 0;
  const observedAt = parseOpenMeteoIso(current.time, offsetSeconds);
  const hourlyData = forecast.hourly;
  const hourlyTimes = hourlyData?.time ?? [];

  const hourly = hourlyTimes.slice(0, 48).map((time, i) => ({
    time: parseOpenMeteoIso(time, offsetSeconds),
    temperatureC: numOrUndefined(hourlyData?.temperature_2m[i]) ?? current.temperature_2m,
    feelsLikeC: numOrUndefined(hourlyData?.apparent_temperature?.[i]),
    humidityPct: numOrUndefined(hourlyData?.relative_humidity_2m?.[i]),
    windSpeedKmh: numOrUndefined(hourlyData?.wind_speed_10m?.[i]),
    precipitationMm: numOrUndefined(hourlyData?.precipitation?.[i]),
    precipitationProbabilityPct: numOrUndefined(hourlyData?.precipitation_probability?.[i]),
    weatherCode: numOrUndefined(hourlyData?.weather_code[i]) ?? current.weather_code,
    uvIndex: numOrUndefined(hourlyData?.uv_index?.[i]),
    isDay: hourlyData?.is_day?.[i] !== undefined ? hourlyData.is_day[i] === 1 : undefined,
  }));

  const dailyData = forecast.daily;
  const dailyTimes = dailyData?.time ?? [];
  const daily = dailyTimes.map((date, i) => ({
    date,
    tempMinC: numOrUndefined(dailyData?.temperature_2m_min[i]) ?? current.temperature_2m,
    tempMaxC: numOrUndefined(dailyData?.temperature_2m_max[i]) ?? current.temperature_2m,
    sunrise: tryParseOpenMeteoIso(dailyData?.sunrise?.[i], offsetSeconds),
    sunset: tryParseOpenMeteoIso(dailyData?.sunset?.[i], offsetSeconds),
    precipitationSumMm: numOrUndefined(dailyData?.precipitation_sum?.[i]),
    precipitationProbabilityMaxPct: numOrUndefined(
      dailyData?.precipitation_probability_max?.[i],
    ),
    weatherCode: numOrUndefined(dailyData?.weather_code[i]) ?? current.weather_code,
    uvIndexMax: numOrUndefined(dailyData?.uv_index_max?.[i]),
    windSpeedMaxKmh: numOrUndefined(dailyData?.wind_speed_10m_max?.[i]),
  }));

  const currentHourIdx = findNearestHourIndex(
    hourly.map((h) => h.time),
    observedAt,
  );
  const hourlyVisibilityMeters =
    currentHourIdx >= 0 ? numOrUndefined(forecast.hourly?.visibility?.[currentHourIdx]) : undefined;
  const fallbackVisibilityMeters = numOrUndefined(current.visibility);
  const visibilityKm =
    hourlyVisibilityMeters !== undefined
      ? Math.round((hourlyVisibilityMeters / 1000) * 10) / 10
      : fallbackVisibilityMeters !== undefined
        ? Math.round(
            (fallbackVisibilityMeters > 100 ? fallbackVisibilityMeters / 1000 : fallbackVisibilityMeters) *
              10,
          ) / 10
        : undefined;

  const normalizedLocation = NamedLocationSchema.parse({
    ...location,
    id: location.id || locationIdFromPoint(location.point.lat, location.point.lon),
    country: location.country,
  });

  const usAqi = numOrUndefined(airQuality?.current?.us_aqi);
  const provider = params.provider ?? "openmeteo";
  const uvIndexCurrent =
    (currentHourIdx >= 0 ? hourly[currentHourIdx]?.uvIndex : undefined) ?? daily[0]?.uvIndexMax;

  const alerts = deriveOpenMeteoAlerts({
    location: normalizedLocation,
    observedAt,
    currentTempC: current.temperature_2m,
    weatherCode: current.weather_code,
    precipitationMm: numOrUndefined(current.precipitation) ?? 0,
    windSpeedKmh: numOrUndefined(current.wind_speed_10m) ?? 0,
    todayMaxC: daily[0]?.tempMaxC,
    todayMinC: daily[0]?.tempMinC,
    todayRainMm: daily[0]?.precipitationSumMm,
    usAqi,
    source: provider,
  });

  return WeatherSnapshotSchema.parse({
    fetchedAt: params.fetchedAt ?? new Date().toISOString(),
    location: normalizedLocation,
    provider,
    current: {
      observedAt,
      temperatureC: current.temperature_2m,
      feelsLikeC: numOrUndefined(current.apparent_temperature),
      humidityPct: numOrUndefined(current.relative_humidity_2m),
      windSpeedKmh: numOrUndefined(current.wind_speed_10m),
      windDirectionDeg: numOrUndefined(current.wind_direction_10m),
      pressureHpa: numOrUndefined(current.pressure_msl),
      visibilityKm,
      cloudCoverPct: numOrUndefined(current.cloud_cover),
      precipitationMm: numOrUndefined(current.precipitation),
      weatherCode: current.weather_code,
      conditionText: wmoConditionText(current.weather_code),
      isDay: current.is_day === 1,
    },
    hourly,
    daily,
    airQuality:
      usAqi !== undefined
        ? {
            aqi: usAqi,
            pm25: numOrUndefined(airQuality?.current?.pm2_5),
            pm10: numOrUndefined(airQuality?.current?.pm10),
            category: aqiCategory(usAqi),
          }
        : undefined,
    uvIndexCurrent,
    alerts,
  });
}

export function mapOpenMeteoGeocodeResults(json: OpenMeteoGeocodeJson): NamedLocation[] {
  return (json.results ?? []).map((r) =>
    NamedLocationSchema.parse({
      id: `om-${String(r.id)}`,
      name: r.name,
      district: r.admin2,
      state: r.admin1,
      country: r.country_code ?? "IN",
      point: { lat: r.latitude, lon: r.longitude },
    }),
  );
}
