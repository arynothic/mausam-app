import type { LocationServiceError } from "@/services/locationService";
import type { WeatherServiceError } from "@/services/weatherService";

export function describeLocationError(
  err: LocationServiceError | null,
  t: (key: string) => string,
): { message: string; canOpenSettings: boolean } | null {
  if (!err) return null;
  switch (err.code) {
    case "PERMISSION_DENIED":
      if (err.canAskAgain === false) {
        return { message: t("places.gpsBlocked"), canOpenSettings: true };
      }
      return { message: t("places.gpsDenied"), canOpenSettings: false };
    case "SERVICES_DISABLED":
      return { message: t("places.gpsDisabled"), canOpenSettings: true };
    case "TIMEOUT":
      return { message: t("places.gpsTimeout"), canOpenSettings: false };
    case "INVALID_COORDINATES":
      return { message: t("places.gpsInvalid"), canOpenSettings: false };
    case "UNAVAILABLE":
    default:
      return { message: t("places.gpsUnavailable"), canOpenSettings: false };
  }
}

export function describeWeatherError(
  err: WeatherServiceError | null | undefined,
  t: (key: string) => string,
): string {
  if (!err) return t("home.feedErrorHint");
  switch (err.code) {
    case "INVALID_COORDINATES":
      return t("home.invalidCoordsHint");
    case "TIMEOUT":
      return t("home.timeoutHint");
    case "NETWORK_ERROR":
    case "UPSTREAM_ERROR":
      return t("home.networkErrorHint");
    default:
      return t("home.feedErrorHint");
  }
}
