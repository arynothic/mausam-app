import type { HomeFeed, WeatherSnapshot } from "@mausam/shared";
import { readString, writeString } from "@/lib/persistStorage";

const WEATHER_PREFIX = "weather:";
const LAST_WEATHER_KEY = "weather:last";
const FEED_PREFIX = "feed:";

const memoryWeatherCache = new Map<string, WeatherSnapshot>();
let memoryLastWeather: WeatherSnapshot | null = null;

export async function cacheWeatherSnapshot(
  locationId: string,
  snapshot: WeatherSnapshot,
): Promise<void> {
  memoryWeatherCache.set(locationId, snapshot);
  memoryLastWeather = snapshot;
  const serialized = JSON.stringify(snapshot);
  await Promise.all([
    writeString(`${WEATHER_PREFIX}${locationId}`, serialized),
    writeString(LAST_WEATHER_KEY, serialized),
  ]);
}

export function getSyncCachedWeatherSnapshot(locationId: string): WeatherSnapshot | null {
  return memoryWeatherCache.get(locationId) ?? null;
}

export async function getCachedWeatherSnapshot(
  locationId: string,
): Promise<WeatherSnapshot | null> {
  const inMem = memoryWeatherCache.get(locationId);
  if (inMem) return inMem;
  const raw = await readString(`${WEATHER_PREFIX}${locationId}`);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as WeatherSnapshot;
    memoryWeatherCache.set(locationId, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export async function getLastCachedWeatherSnapshot(): Promise<WeatherSnapshot | null> {
  if (memoryLastWeather) return memoryLastWeather;
  const raw = await readString(LAST_WEATHER_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as WeatherSnapshot;
    memoryLastWeather = parsed;
    return parsed;
  } catch {
    return null;
  }
}

export async function cacheHomeFeed(
  locationId: string,
  persona: string,
  feed: HomeFeed,
): Promise<void> {
  await writeString(`${FEED_PREFIX}${locationId}:${persona}`, JSON.stringify(feed));
}

export async function getCachedHomeFeed(
  locationId: string,
  persona: string,
): Promise<HomeFeed | null> {
  const raw = await readString(`${FEED_PREFIX}${locationId}:${persona}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as HomeFeed;
  } catch {
    return null;
  }
}
