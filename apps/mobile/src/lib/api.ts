import type {
  HomeFeed,
  UserProfile,
  WeatherAlert,
  WeatherSnapshot,
  NamedLocation,
} from "@mausam/shared";
import Constants from "expo-constants";
import { Platform } from "react-native";

const DEFAULT_WEB = "http://localhost:3001";
const DEFAULT_ANDROID_EMULATOR = "http://10.0.2.2:3001";
const PROFILE_TIMEOUT_MS = 3000;
const DEFAULT_TIMEOUT_MS = 8000;

function resolveLanHostUri(): string | null {
  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) return null;
  const host = hostUri.split(":")[0]?.trim();
  if (!host) return null;
  // Tunnel hosts (e.g. *.exp.direct / *.ngrok*) only proxy Metro port 8081, not API port 3001.
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".exp.direct") ||
    host.includes("ngrok")
  ) {
    return null;
  }
  return `http://${host}:3001`;
}

export function isTunnelWithoutPublicApiUrl(): boolean {
  if (process.env.EXPO_PUBLIC_API_URL) return false;
  if (Platform.OS === "web") return false;
  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) return false;
  const host = hostUri.split(":")[0]?.trim() ?? "";
  return host.endsWith(".exp.direct") || host.includes("ngrok");
}

export function getApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  if (Platform.OS !== "web") {
    const lan = resolveLanHostUri();
    if (lan) return lan;
  }
  if (Platform.OS === "android") return DEFAULT_ANDROID_EMULATOR;
  return DEFAULT_WEB;
}

interface ApiErrorBody {
  error?: { message?: string; code?: string };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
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
  const res = await fetchWithTimeout(`${getApiBaseUrl()}/v1/feed`, {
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
  const res = await fetchWithTimeout(`${getApiBaseUrl()}/v1/weather?${params}`);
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
  const res = await fetchWithTimeout(`${getApiBaseUrl()}/v1/alerts?${params}`);
  return parseJson<{ alerts: WeatherAlert[]; fetchedAt: string; location: NamedLocation }>(res);
}

export async function searchLocations(
  q: string,
  limit = 8,
): Promise<{ locations: NamedLocation[] }> {
  const params = new URLSearchParams({ q, limit: String(limit) });
  const res = await fetchWithTimeout(`${getApiBaseUrl()}/v1/locations/search?${params}`);
  return parseJson<{ locations: NamedLocation[] }>(res);
}

export async function putProfile(profile: UserProfile): Promise<UserProfile> {
  if (isTunnelWithoutPublicApiUrl()) {
    return profile;
  }
  const res = await fetchWithTimeout(
    `${getApiBaseUrl()}/v1/profile/${encodeURIComponent(profile.deviceId)}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    },
    PROFILE_TIMEOUT_MS,
  );
  return parseJson<UserProfile>(res);
}

export async function getProfile(deviceId: string): Promise<UserProfile | null> {
  const res = await fetchWithTimeout(
    `${getApiBaseUrl()}/v1/profile/${encodeURIComponent(deviceId)}`,
    {},
    PROFILE_TIMEOUT_MS,
  );
  if (res.status === 404) return null;
  return parseJson<UserProfile>(res);
}
