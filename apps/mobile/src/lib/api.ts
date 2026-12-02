import type {
  HomeFeed,
  UserProfile,
  WeatherAlert,
  WeatherSnapshot,
  NamedLocation,
} from "@mausam/shared";
import { Platform } from "react-native";

const DEFAULT_WEB = "http://localhost:3001";
const DEFAULT_ANDROID_EMULATOR = "http://10.0.2.2:3001";

export function getApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  if (Platform.OS === "android") return DEFAULT_ANDROID_EMULATOR;
  return DEFAULT_WEB;
}

interface ApiErrorBody {
  error?: { message?: string; code?: string };
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json()) as T | ApiErrorBody;
  if (!res.ok) {
    const err = data as ApiErrorBody;
    throw new Error(err.error?.message ?? `Request failed (${String(res.status)})`);
  }
  return data as T;
}

export async function fetchHomeFeed(profile: UserProfile): Promise<HomeFeed> {
  const res = await fetch(`${getApiBaseUrl()}/v1/feed`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile }),
  });
  return parseJson<HomeFeed>(res);
}

export async function fetchWeather(
  lat: number,
  lon: number,
  name?: string,
): Promise<WeatherSnapshot> {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    ...(name ? { name } : {}),
  });
  const res = await fetch(`${getApiBaseUrl()}/v1/weather?${params}`);
  return parseJson<WeatherSnapshot>(res);
}

export async function fetchAlerts(
  lat: number,
  lon: number,
  name?: string,
): Promise<{ alerts: WeatherAlert[]; fetchedAt: string; location: NamedLocation }> {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    ...(name ? { name } : {}),
  });
  const res = await fetch(`${getApiBaseUrl()}/v1/alerts?${params}`);
  return parseJson<{ alerts: WeatherAlert[]; fetchedAt: string; location: NamedLocation }>(res);
}

export async function searchLocations(
  q: string,
  limit = 8,
): Promise<{ locations: NamedLocation[] }> {
  const params = new URLSearchParams({ q, limit: String(limit) });
  const res = await fetch(`${getApiBaseUrl()}/v1/locations/search?${params}`);
  return parseJson<{ locations: NamedLocation[] }>(res);
}

export async function reverseLocation(
  lat: number,
  lon: number,
): Promise<{ location: NamedLocation }> {
  const params = new URLSearchParams({ lat: String(lat), lon: String(lon) });
  const res = await fetch(`${getApiBaseUrl()}/v1/locations/reverse?${params}`);
  return parseJson<{ location: NamedLocation }>(res);
}

export async function putProfile(profile: UserProfile): Promise<UserProfile> {
  const res = await fetch(`${getApiBaseUrl()}/v1/profile/${encodeURIComponent(profile.deviceId)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });
  return parseJson<UserProfile>(res);
}

export async function getProfile(deviceId: string): Promise<UserProfile | null> {
  const res = await fetch(`${getApiBaseUrl()}/v1/profile/${encodeURIComponent(deviceId)}`);
  if (res.status === 404) return null;
  return parseJson<UserProfile>(res);
}
