import { describe, expect, it, vi } from "vitest";
import type { NamedLocation } from "@mausam/shared";

vi.mock("react-native", () => ({
  Platform: { OS: "web" },
}));

vi.mock("expo-location", () => ({
  PermissionStatus: { GRANTED: "granted", DENIED: "denied" },
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: vi.fn(),
  getCurrentPositionAsync: vi.fn(),
  getLastKnownPositionAsync: vi.fn(),
  reverseGeocodeAsync: vi.fn(),
}));

const reverseLocationMock = vi.fn<
  (lat: number, lon: number) => Promise<{ location: NamedLocation }>
>();
vi.mock("@/lib/api", () => ({
  reverseLocation: (lat: number, lon: number) => reverseLocationMock(lat, lon),
}));

import * as Location from "expo-location";
import {
  buildFallbackLiveLocation,
  detectCurrentLocation,
  formatCoordinates,
  LIVE_LOCATION_ID,
  LocationPermissionError,
} from "./location";

describe("location helpers", () => {
  it("formats coordinates cleanly", () => {
    expect(formatCoordinates(28.6139, 77.209)).toBe("28.61°N, 77.21°E");
    expect(formatCoordinates(-33.8688, -151.2093)).toBe("33.87°S, 151.21°W");
  });

  it("builds fallback live location from nearest India seed", () => {
    const loc = buildFallbackLiveLocation(28.58, 77.22);
    expect(loc.id).toBe(LIVE_LOCATION_ID);
    expect(loc.name).toBe("New Delhi");
    expect(loc.point).toEqual({ lat: 28.58, lon: 77.22 });
  });

  it("throws LocationPermissionError when permission is denied", async () => {
    vi.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValueOnce({
      status: Location.PermissionStatus.DENIED,
      granted: false,
      canAskAgain: true,
      expires: "never",
    });

    await expect(detectCurrentLocation()).rejects.toBeInstanceOf(LocationPermissionError);
  });

  it("resolves live GPS coordinates via API reverse geocode on web", async () => {
    vi.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValueOnce({
      status: Location.PermissionStatus.GRANTED,
      granted: true,
      canAskAgain: true,
      expires: "never",
    });
    vi.mocked(Location.getCurrentPositionAsync).mockResolvedValueOnce({
      coords: {
        latitude: 28.4595,
        longitude: 77.0266,
        altitude: null,
        accuracy: 20,
        altitudeAccuracy: null,
        heading: null,
        speed: null,
      },
      timestamp: Date.now(),
    });
    reverseLocationMock.mockResolvedValueOnce({
      location: {
        id: LIVE_LOCATION_ID,
        name: "Gurugram",
        state: "Haryana",
        country: "IN",
        point: { lat: 28.4595, lon: 77.0266 },
      },
    });

    const loc = await detectCurrentLocation();
    expect(loc.id).toBe(LIVE_LOCATION_ID);
    expect(loc.name).toBe("Gurugram");
    expect(loc.state).toBe("Haryana");
  });
});

