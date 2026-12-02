export type WeatherIllustrationKind =
  | "clear"
  | "partly_cloudy"
  | "cloudy"
  | "rain"
  | "thunderstorm"
  | "snow"
  | "fog";

export function resolveWeatherConditionKind(weatherCode = 0): WeatherIllustrationKind {
  if (weatherCode >= 95) return "thunderstorm";
  if ((weatherCode >= 71 && weatherCode <= 77) || weatherCode === 85 || weatherCode === 86) {
    return "snow";
  }
  if (
    (weatherCode >= 51 && weatherCode <= 67) ||
    (weatherCode >= 80 && weatherCode <= 82)
  ) {
    return "rain";
  }
  if (weatherCode === 45 || weatherCode === 48) return "fog";
  if (weatherCode === 3) return "cloudy";
  if (weatherCode === 1 || weatherCode === 2) return "partly_cloudy";
  return "clear";
}

export function isDrizzleCode(weatherCode = 0): boolean {
  return weatherCode >= 51 && weatherCode <= 57;
}
