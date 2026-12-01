export interface MessageTree {
  tabs: Record<string, string>;
  onboarding: Record<string, string>;
  personas: Record<string, string>;
  home: Record<string, string>;
  forecast: Record<string, string>;
  alerts: Record<string, string>;
  places: Record<string, string>;
  settings: Record<string, string>;
  common: Record<string, string>;
}

export const en: MessageTree = {
  tabs: { home: "Home", forecast: "Forecast", alerts: "Alerts", places: "Places", settings: "Settings" },
  onboarding: {
    title: "Welcome to Mausam",
    subtitle: "Pick how you use weather — we will personalise your home feed.",
    lens: "Choose your lens",
    city: "Home city",
    cta: "Get started",
  },
  personas: {
    generalLabel: "General",
    generalDesc: "Balanced daily weather & outlook",
    runnerLabel: "Runner",
    runnerDesc: "Run windows, AQI, UV & feels-like",
    farmerLabel: "Farmer",
    farmerDesc: "Rain outlook, spray & crop advisories",
    parentLabel: "Parent",
    parentDesc: "School commute, play & air quality",
    travellerLabel: "Traveller",
    travellerDesc: "Route weather, delays & packing",
  },
  home: {
    title: "Your Mausam",
    hero: "Today's outlook",
    forYou: "For you",
    offline: "Showing cached data — connect for latest updates.",
    feedError: "Feed unavailable",
    feedErrorHint: "Start the API (pnpm dev:api) and set EXPO_PUBLIC_API_URL if needed.",
    feelsLike: "Feels like",
    humidity: "Humidity",
    wind: "Wind",
    aqi: "AQI",
    whySeeThis: "Why am I seeing this?",
  },
  forecast: { title: "Forecast", hours: "Next 12 hours", days: "7-day outlook" },
  alerts: {
    title: "Alerts",
    subtitle: "Active warnings for your location",
    empty: "All clear",
    emptyMsg: "No active weather warnings for your location right now.",
    actions: "Recommended actions",
    areas: "Affected areas",
  },
  places: {
    title: "Places",
    current: "Active location",
    saved: "Saved places",
    results: "Search results",
    search: "Search city, district, or village…",
    noResults: "No matching locations found.",
  },
  settings: {
    title: "Settings",
    preferences: "Preferences",
    notificationsSection: "Notifications",
    diagnostics: "App & Diagnostics",
    units: "Temperature unit",
    language: "Language",
    notifications: "Severe weather alerts",
    notificationsHint: "Local notification when warnings are active",
    apiBase: "API endpoint",
    deviceId: "Device ID",
    gallery: "UI gallery (dev)",
    reset: "Reset onboarding",
  },
  common: { why: "Why", close: "Close", today: "Today", retry: "Try again" },
};
