import {
  INDIA_SEED_LOCATIONS,
  seedToNamedLocation,
  type PersonaId,
  type UserProfile,
} from "@mausam/shared";

export function createDefaultProfile(deviceId: string, activePersona: PersonaId): UserProfile {
  const seed = INDIA_SEED_LOCATIONS[0];
  if (!seed) {
    throw new Error("No seed locations configured");
  }
  const location = seedToNamedLocation(seed);
  return {
    deviceId,
    personas: ["general", "runner", "farmer", "parent", "traveller"],
    activePersona,
    locations: [location],
    primaryLocationId: location.id,
    units: { temperature: "celsius", windSpeed: "kmh", precipitation: "mm" },
    sensitivities: { asthma: false, heatSensitive: false },
    farmer: activePersona === "farmer" ? { crops: ["wheat"] } : undefined,
    runner: activePersona === "runner" ? { preferredRunWindow: "morning" } : undefined,
    language: "en",
    cardVisibility: { hiddenCardIds: [], pinnedCardIds: [] },
  };
}
