import { beforeEach, describe, expect, it, vi } from "vitest";

const { locationMock, platformMock } = vi.hoisted((): {
  platformMock: { OS: "android" | "ios" | "web" };
  locationMock: {
    Accuracy: { Balanced: number };
    PermissionStatus: {
      GRANTED: string;
      DENIED: string;
      UNDETERMINED: string;
    };
    getForegroundPermissionsAsync: ReturnType<typeof vi.fn>;
    requestForegroundPermissionsAsync: ReturnType<typeof vi.fn>;
    hasServicesEnabledAsync: ReturnType<typeof vi.fn>;
    getLastKnownPositionAsync: ReturnType<typeof vi.fn>;
    getCurrentPositionAsync: ReturnType<typeof vi.fn>;
    reverseGeocodeAsync: ReturnType<typeof vi.fn>;
  };
} => ({
  platformMock: { OS: "android" },
  locationMock: {
    Accuracy: { Balanced: 3 },
    PermissionStatus: {
      GRANTED: "granted",
      DENIED: "denied",
      UNDETERMINED: "undetermined",
    },
    getForegroundPermissionsAsync: vi.fn(),
    requestForegroundPermissionsAsync: vi.fn(),
    hasServicesEnabledAsync: vi.fn(),
    getLastKnownPositionAsync: vi.fn(),
    getCurrentPositionAsync: vi.fn(),
    reverseGeocodeAsync: vi.fn(),
  },
}));

vi.mock("react-native", () => ({
  Platform: platformMock,
  Linking: { openSettings: vi.fn() },
}));

vi.mock("expo-location", () => locationMock);

import {
  detectCurrentGpsLocation,
  getFastLastKnownGpsLocation,
} from "./locationService";

describe("locationService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    platformMock.OS = "android";
    locationMock.hasServicesEnabledAsync.mockResolvedValue(true);
    locationMock.reverseGeocodeAsync.mockResolvedValue([
      {
        city: "Bengaluru",
        district: "Bengaluru Urban",
        region: "Karnataka",
        isoCountryCode: "IN",
      },
    ]);
  });

  it("reads last-known location immediately without prompting when permission is granted", async () => {
    locationMock.getForegroundPermissionsAsync.mockResolvedValue({
      granted: true,
      canAskAgain: true,
      status: "granted",
    });
    locationMock.getLastKnownPositionAsync.mockResolvedValue({
      coords: { latitude: 12.9716, longitude: 77.5946, accuracy: 25 },
      timestamp: 1_700_000_000_000,
    });

    const result = await getFastLastKnownGpsLocation();
    expect(result?.location.name).toBe("Bengaluru");
    expect(result?.source).toBe("last_known");
    expect(locationMock.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  });

  it("returns null on last-known check when permission is denied or services off", async () => {
    locationMock.getForegroundPermissionsAsync.mockResolvedValue({
      granted: false,
      canAskAgain: true,
      status: "denied",
    });
    expect(await getFastLastKnownGpsLocation()).toBeNull();
    expect(locationMock.getLastKnownPositionAsync).not.toHaveBeenCalled();
  });

  it("throws PERMISSION_DENIED with canAskAgain=false when permanently blocked", async () => {
    locationMock.getForegroundPermissionsAsync.mockResolvedValue({
      granted: false,
      canAskAgain: false,
      status: "denied",
    });

    await expect(detectCurrentGpsLocation()).rejects.toMatchObject({
      code: "PERMISSION_DENIED",
      canAskAgain: false,
    });
  });

  it("throws SERVICES_DISABLED when GPS hardware switch is turned off", async () => {
    locationMock.getForegroundPermissionsAsync.mockResolvedValue({
      granted: true,
      canAskAgain: true,
      status: "granted",
    });
    locationMock.hasServicesEnabledAsync.mockResolvedValue(false);

    await expect(detectCurrentGpsLocation()).rejects.toMatchObject({
      code: "SERVICES_DISABLED",
    });
  });

  it("throws INVALID_COORDINATES if native GPS returns NaN or out-of-range coordinates", async () => {
    locationMock.getForegroundPermissionsAsync.mockResolvedValue({
      granted: true,
      canAskAgain: true,
      status: "granted",
    });
    locationMock.getCurrentPositionAsync.mockResolvedValue({
      coords: { latitude: Number.NaN, longitude: 77.5 },
      timestamp: Date.now(),
    });

    await expect(detectCurrentGpsLocation()).rejects.toMatchObject({
      code: "INVALID_COORDINATES",
    });
  });

  it("throws TIMEOUT when getCurrentPositionAsync exceeds timeout", async () => {
    locationMock.getForegroundPermissionsAsync.mockResolvedValue({
      granted: true,
      canAskAgain: true,
      status: "granted",
    });
    locationMock.getCurrentPositionAsync.mockImplementation(
      () => new Promise(() => undefined),
    );

    await expect(detectCurrentGpsLocation({ timeoutMs: 25 })).rejects.toMatchObject({
      code: "TIMEOUT",
    });
  });

  it("detects valid current position, reverse-geocodes city, and deduplicates concurrent requests", async () => {
    locationMock.getForegroundPermissionsAsync.mockResolvedValue({
      granted: false,
      canAskAgain: true,
      status: "undetermined",
    });
    locationMock.requestForegroundPermissionsAsync.mockResolvedValue({
      granted: true,
      canAskAgain: true,
      status: "granted",
    });
    locationMock.getCurrentPositionAsync.mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(() => {
            resolve({
              coords: { latitude: 12.9716, longitude: 77.5946, accuracy: 18 },
              timestamp: 1_700_000_001_000,
            });
          }, 20);
        }),
    );

    const [a, b] = await Promise.all([detectCurrentGpsLocation(), detectCurrentGpsLocation()]);
    expect(locationMock.getCurrentPositionAsync).toHaveBeenCalledTimes(1);
    expect(a.location.name).toBe("Bengaluru");
    expect(a.location.state).toBe("Karnataka");
    expect(b.source).toBe("current");
  });
});
