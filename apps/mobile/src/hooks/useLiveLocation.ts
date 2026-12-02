import { useCallback, useState } from "react";
import type { NamedLocation } from "@mausam/shared";
import { detectCurrentLocation, LocationPermissionError } from "@/lib/location";
import { useProfileStore } from "@/store/profileStore";
import { useI18n } from "@/i18n";

export function useLiveLocation() {
  const { t } = useI18n();
  const setPrimaryLocation = useProfileStore((s) => s.setPrimaryLocation);
  const syncProfile = useProfileStore((s) => s.syncProfile);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locate = useCallback(
    async (options?: { applyToProfile?: boolean }): Promise<NamedLocation | null> => {
      const applyToProfile = options?.applyToProfile ?? true;
      setLocating(true);
      setError(null);
      try {
        const detected = await detectCurrentLocation();
        if (applyToProfile) {
          setPrimaryLocation(detected);
          void syncProfile().catch(() => undefined);
        }
        return detected;
      } catch (err) {
        if (err instanceof LocationPermissionError) {
          setError(t("places.permissionDenied"));
        } else {
          setError(t("places.locationError"));
        }
        return null;
      } finally {
        setLocating(false);
      }
    },
    [setPrimaryLocation, syncProfile, t],
  );

  return { locate, locating, error, clearError: () => { setError(null); } };
}

