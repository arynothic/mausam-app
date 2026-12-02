import {
  isValidCoordinates,
  NamedLocationSchema,
  type NamedLocation,
} from "@mausam/shared";
import * as Location from "expo-location";
import { Linking, Platform } from "react-native";

export type LocationErrorCode =
  | "PERMISSION_DENIED"
  | "SERVICES_DISABLED"
  | "TIMEOUT"
  | "INVALID_COORDINATES"
  | "UNAVAILABLE";

export class LocationServiceError extends Error {
  readonly code: LocationErrorCode;
  readonly canAskAgain?: boolean;

  constructor(
    code: LocationErrorCode,
    message: string,
    options?: { canAskAgain?: boolean; cause?: unknown },
  ) {
    super(message);
    this.name = "LocationServiceError";
    this.code = code;
    this.canAskAgain = options?.canAskAgain;
    if (options?.cause !== undefined) {
      (this as { cause?: unknown }).cause = options.cause;
    }
  }
}

export interface DetectedLocationResult {
  location: NamedLocation;
  accuracyMeters?: number;
  timestampMs: number;
  source: "last_known" | "current";
}

export interface LocationPermissionSnapshot {
  granted: boolean;
  canAskAgain: boolean;
  servicesEnabled: boolean;
  status: Location.PermissionStatus;
}

const DEFAULT_GPS_TIMEOUT_MS = 10_000;
const LAST_KNOWN_MAX_AGE_MS = 15 * 60_000;
const LAST_KNOWN_ACCURACY_METERS = 5_000;

let inFlightCurrentGps: Promise<DetectedLocationResult> | null = null;

function gpsLocationId(lat: number, lon: number): string {
  return `gps-${lat.toFixed(2)}-${lon.toFixed(2)}`;
}

function classifyLocationError(err: unknown): LocationServiceError {
  if (err instanceof LocationServiceError) return err;
  const msg = err instanceof Error ? err.message : String(err);
  if (/permission|denied|not authorized/i.test(msg)) {
    return new LocationServiceError("PERMISSION_DENIED", msg, { cause: err });
  }
  if (/disabled|services.*unavailable|provider.*disabled|turn on location/i.test(msg)) {
    return new LocationServiceError("SERVICES_DISABLED", msg, { cause: err });
  }
  if (/timed out|timeout/i.test(msg)) {
    return new LocationServiceError("TIMEOUT", msg, { cause: err });
  }
  if (/invalid coordinates|out of bounds|nan/i.test(msg)) {
    return new LocationServiceError("INVALID_COORDINATES", msg, { cause: err });
  }
  return new LocationServiceError(
    "UNAVAILABLE",
    msg || "Unable to read device GPS coordinates",
    { cause: err },
  );
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new LocationServiceError("TIMEOUT", message));
    }, timeoutMs);

    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err: unknown) => {
        clearTimeout(timer);
        reject(err instanceof Error ? err : new Error(String(err)));
      },
    );
  });
}

export async function getLocationPermissionState(): Promise<LocationPermissionSnapshot> {
  const [perm, servicesEnabled] = await Promise.all([
    Location.getForegroundPermissionsAsync(),
    Location.hasServicesEnabledAsync().catch(() => true),
  ]);
  return {
    granted: perm.granted,
    canAskAgain: perm.canAskAgain,
    servicesEnabled,
    status: perm.status,
  };
}

export async function ensureForegroundLocationPermission(options?: {
  requestIfNeeded?: boolean;
}): Promise<void> {
  const existing = await Location.getForegroundPermissionsAsync();
  if (!existing.granted) {
    if (options?.requestIfNeeded === false || !existing.canAskAgain) {
      throw new LocationServiceError(
        "PERMISSION_DENIED",
        existing.canAskAgain
          ? "Foreground location permission has not been granted"
          : "Location permission blocked. Enable location access in system settings.",
        { canAskAgain: existing.canAskAgain },
      );
    }
    const requested = await Location.requestForegroundPermissionsAsync();
    if (!requested.granted) {
      throw new LocationServiceError(
        "PERMISSION_DENIED",
        "Location permission was denied",
        { canAskAgain: requested.canAskAgain },
      );
    }
  }

  const servicesEnabled = await Location.hasServicesEnabledAsync().catch(() => true);
  if (!servicesEnabled) {
    throw new LocationServiceError(
      "SERVICES_DISABLED",
      "Device location services (GPS) are turned off",
    );
  }
}

export async function reverseGeocodeCoordinates(
  lat: number,
  lon: number,
): Promise<NamedLocation> {
  if (!isValidCoordinates(lat, lon)) {
    throw new LocationServiceError(
      "INVALID_COORDINATES",
      `GPS returned invalid coordinates (${String(lat)}, ${String(lon)})`,
    );
  }

  const id = gpsLocationId(lat, lon);
  const coordLabel = `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;

  if (Platform.OS !== "web") {
    try {
      const places = await withTimeout(
        Location.reverseGeocodeAsync({ latitude: lat, longitude: lon }),
        5_000,
        "Reverse geocoding timed out",
      );
      const place = places[0];
      if (place) {
        const clean = (value?: string | null): string | undefined => {
          const trimmed = value?.trim();
          if (!trimmed) return undefined;
          return trimmed;
        };
        const primaryName =
          clean(place.city) ??
          clean(place.subregion) ??
          clean(place.district) ??
          clean(place.region) ??
          clean(place.name) ??
          "Current Location";
        const districtCand = clean(place.district);
        const subregionCand = clean(place.subregion);
        const secondaryDistrict =
          districtCand && districtCand !== primaryName
            ? districtCand
            : subregionCand && subregionCand !== primaryName
              ? subregionCand
              : undefined;
        return NamedLocationSchema.parse({
          id,
          name: primaryName,
          district: secondaryDistrict,
          state: clean(place.region),
          country: clean(place.isoCountryCode) ?? "IN",
          point: { lat, lon },
        });
      }
    } catch {
      // Valid coordinates must still load weather even if reverse geocoding fails offline.
    }
  }

  return NamedLocationSchema.parse({
    id,
    name: "Current Location",
    district: coordLabel,
    country: "IN",
    point: { lat, lon },
  });
}

/**
 * Non-prompting fast path: reads cached OS last-known position ONLY if foreground
 * permission is already granted and location services are enabled.
 */
export async function getFastLastKnownGpsLocation(): Promise<DetectedLocationResult | null> {
  try {
    const state = await getLocationPermissionState();
    if (!state.granted || !state.servicesEnabled) {
      return null;
    }

    const pos = await Location.getLastKnownPositionAsync({
      maxAge: LAST_KNOWN_MAX_AGE_MS,
      requiredAccuracy: LAST_KNOWN_ACCURACY_METERS,
    });
    if (!pos) return null;

    const { latitude, longitude } = pos.coords;
    if (!isValidCoordinates(latitude, longitude)) {
      return null;
    }

    const location = await reverseGeocodeCoordinates(latitude, longitude);
    return {
      location,
      accuracyMeters: pos.coords.accuracy ?? undefined,
      timestampMs: pos.timestamp,
      source: "last_known",
    };
  } catch {
    return null;
  }
}

/**
 * Fetches live GPS coordinates and reverse-geocodes them into a NamedLocation.
 * Concurrent calls share a single in-flight hardware/permission request.
 */
export async function detectCurrentGpsLocation(options?: {
  requestPermission?: boolean;
  timeoutMs?: number;
}): Promise<DetectedLocationResult> {
  if (inFlightCurrentGps) {
    return inFlightCurrentGps;
  }

  const request = (async (): Promise<DetectedLocationResult> => {
    try {
      await ensureForegroundLocationPermission({
        requestIfNeeded: options?.requestPermission ?? true,
      });

      const timeoutMs = options?.timeoutMs ?? DEFAULT_GPS_TIMEOUT_MS;
      const pos = await withTimeout(
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }),
        timeoutMs,
        `Location fix timed out after ${String(Math.round(timeoutMs / 1000))}s`,
      );

      const { latitude, longitude, accuracy } = pos.coords;
      if (!isValidCoordinates(latitude, longitude)) {
        throw new LocationServiceError(
          "INVALID_COORDINATES",
          `GPS returned invalid coordinates (${String(latitude)}, ${String(longitude)})`,
        );
      }

      const location = await reverseGeocodeCoordinates(latitude, longitude);
      return {
        location,
        accuracyMeters: accuracy ?? undefined,
        timestampMs: pos.timestamp,
        source: "current",
      };
    } catch (err) {
      throw classifyLocationError(err);
    } finally {
      inFlightCurrentGps = null;
    }
  })();

  inFlightCurrentGps = request;
  return request;
}

export async function openAppLocationSettings(): Promise<boolean> {
  try {
    await Linking.openSettings();
    return true;
  } catch {
    return false;
  }
}
