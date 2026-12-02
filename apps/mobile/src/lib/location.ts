import { Platform } from "react-native";
import * as Location from "expo-location";
import { nearestIndiaSeed, type NamedLocation } from "@mausam/shared";
import { reverseLocation } from "@/lib/api";

export const LIVE_LOCATION_ID = "current-location";

export class LocationPermissionError extends Error {
  constructor(message = "Location permission denied") {
    super(message);
    this.name = "LocationPermissionError";
  }
}

export function formatCoordinates(lat: number, lon: number): string {
  const latDir = lat >= 0 ? "N" : "S";
  const lonDir = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`;
}

export function buildFallbackLiveLocation(lat: number, lon: number): NamedLocation {
  const roundedLat = Math.round(lat * 10000) / 10000;
  const roundedLon = Math.round(lon * 10000) / 10000;
  const near = nearestIndiaSeed(lat, lon);
  if (near) {
    return {
      id: LIVE_LOCATION_ID,
      name: near.seed.name,
      district: near.seed.district,
      state: near.seed.state,
      country: "IN",
      point: { lat: roundedLat, lon: roundedLon },
    };
  }
  return {
    id: LIVE_LOCATION_ID,
    name: formatCoordinates(lat, lon),
    country: "IN",
    point: { lat: roundedLat, lon: roundedLon },
  };
}

async function resolvePosition(): Promise<Location.LocationObject> {
  try {
    return await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
  } catch (err) {
    if (Platform.OS !== "web") {
      const last = await Location.getLastKnownPositionAsync();
      if (last) return last;
    }
    throw err;
  }
}

/**
 * Requests foreground location permission, reads GPS coordinates, and resolves
 * them into a `NamedLocation` (native reverse geocoding → API reverse geocode → seed fallback).
 */
export async function detectCurrentLocation(): Promise<NamedLocation> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== Location.PermissionStatus.GRANTED) {
    throw new LocationPermissionError();
  }

  const pos = await resolvePosition();
  const lat = Math.round(pos.coords.latitude * 10000) / 10000;
  const lon = Math.round(pos.coords.longitude * 10000) / 10000;

  if (Platform.OS !== "web") {
    try {
      const places = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
      const first = places[0];
      if (first) {
        const name = (first.city ?? first.district ?? first.subregion ?? first.name ?? "").trim();
        if (name) {
          return {
            id: LIVE_LOCATION_ID,
            name,
            district: first.district && first.district !== name ? first.district : undefined,
            state: first.region ?? undefined,
            country: first.isoCountryCode ?? "IN",
            point: { lat, lon },
          };
        }
      }
    } catch {
      // Fall through to API reverse geocode / offline seed fallback.
    }
  }

  try {
    const { location } = await reverseLocation(lat, lon);
    return {
      ...location,
      id: LIVE_LOCATION_ID,
      point: { lat, lon },
    };
  } catch {
    return buildFallbackLiveLocation(lat, lon);
  }
}

