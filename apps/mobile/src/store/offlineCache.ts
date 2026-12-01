import type { HomeFeed, WeatherSnapshot } from "@mausam/shared";
import { readString, writeString } from "@/lib/persistStorage";

const WEATHER_PREFIX = "weather:";
const FEED_PREFIX = "feed:";

export async function cacheWeatherSnapshot(
  locationId: string,
  snapshot: WeatherSnapshot,
): Promise<void> {
  await writeString(`${WEATHER_PREFIX}${locationId}`, JSON.stringify(snapshot));
}

export async function getCachedWeatherSnapshot(
  locationId: string,
): Promise<WeatherSnapshot | null> {
  const raw = await readString(`${WEATHER_PREFIX}${locationId}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as WeatherSnapshot;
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
