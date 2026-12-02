import { useCallback, useEffect, useState } from "react";
import type { NamedLocation } from "@mausam/shared";
import {
  detectCurrentGpsLocation,
  getFastLastKnownGpsLocation,
  getLocationPermissionState,
  LocationServiceError,
  openAppLocationSettings,
  type LocationPermissionSnapshot,
} from "@/services/locationService";
import { useProfileStore } from "@/store/profileStore";

const AUTO_GPS_REFRESH_INTERVAL_MS = 5 * 60_000;
let lastAutoGpsAttemptMs = 0;

export interface UseLocationControllerOptions {
  /** Automatically sync last-known + fresh GPS on mount when GPS mode is active. */
  autoSync?: boolean;
}

export function useLocationController(options?: UseLocationControllerOptions) {
  const onboardingComplete = useProfileStore((s) => s.onboardingComplete);
  const useGpsLocation = useProfileStore((s) => s.useGpsLocation);
  const setGpsLocation = useProfileStore((s) => s.setGpsLocation);

  const [detecting, setDetecting] = useState(false);
  const [gpsError, setGpsError] = useState<LocationServiceError | null>(null);
  const [permissionState, setPermissionState] = useState<LocationPermissionSnapshot | null>(null);

  const refreshPermissionState = useCallback(async () => {
    try {
      const state = await getLocationPermissionState();
      setPermissionState(state);
      return state;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    void refreshPermissionState();
  }, [refreshPermissionState]);

  const detectAndUseCurrentLocation = useCallback(
    async (opts?: { requestPermission?: boolean; activate?: boolean }): Promise<NamedLocation | null> => {
      setDetecting(true);
      setGpsError(null);
      try {
        const result = await detectCurrentGpsLocation({
          requestPermission: opts?.requestPermission ?? true,
        });
        setGpsLocation(result.location, result.source, opts?.activate ?? true);
        void refreshPermissionState();
        return result.location;
      } catch (err) {
        const typed =
          err instanceof LocationServiceError
            ? err
            : new LocationServiceError("UNAVAILABLE", err instanceof Error ? err.message : String(err));
        setGpsError(typed);
        void refreshPermissionState();
        return null;
      } finally {
        setDetecting(false);
      }
    },
    [refreshPermissionState, setGpsLocation],
  );

  // Fast initial startup: read cached last-known GPS immediately (never prompting),
  // then quietly refresh live GPS coordinates if permission was already granted.
  useEffect(() => {
    if (!options?.autoSync || !onboardingComplete || !useGpsLocation) return;
    const now = Date.now();
    if (now - lastAutoGpsAttemptMs < AUTO_GPS_REFRESH_INTERVAL_MS) return;
    lastAutoGpsAttemptMs = now;

    const controller = new AbortController();
    const isAborted = (): boolean => controller.signal.aborted;

    void (async () => {
      const fast = await getFastLastKnownGpsLocation();
      if (!isAborted() && fast) {
        setGpsLocation(fast.location, "last_known", true);
      }
      if (!isAborted()) {
        try {
          const fresh = await detectCurrentGpsLocation({ requestPermission: false });
          if (!isAborted()) {
            setGpsLocation(fresh.location, "current", true);
            setGpsError(null);
          }
        } catch (err) {
          if (!isAborted() && err instanceof LocationServiceError) {
            setGpsError(err);
          }
        } finally {
          if (!isAborted()) {
            void refreshPermissionState();
          }
        }
      }
    })();

    return () => {
      controller.abort();
    };
  }, [options?.autoSync, onboardingComplete, useGpsLocation, setGpsLocation, refreshPermissionState]);

  const clearGpsError = useCallback(() => {
    setGpsError(null);
  }, []);

  return {
    detecting,
    gpsError,
    permissionState,
    detectAndUseCurrentLocation,
    refreshPermissionState,
    openSettings: openAppLocationSettings,
    clearGpsError,
  };
}
