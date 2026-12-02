import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { NamedLocation, PersonaId, UserProfile } from "@mausam/shared";
import { putProfile } from "@/lib/api";
import { createDefaultProfile } from "@/lib/defaultProfile";
import { zustandPersistStorage } from "@/lib/persistStorage";

function randomDeviceId(): string {
  return `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const storage = createJSONStorage(() => zustandPersistStorage);

export type GpsLocationSource = "last_known" | "current";

interface ProfileState {
  deviceId: string;
  onboardingComplete: boolean;
  profile: UserProfile | null;
  gpsLocation: NamedLocation | null;
  gpsUpdatedAt: string | null;
  gpsSource: GpsLocationSource | null;
  useGpsLocation: boolean;
  ensureDeviceId: () => string;
  completeOnboarding: (
    persona: PersonaId,
    location: NamedLocation,
    options?: { isGps?: boolean },
  ) => Promise<void>;
  setActivePersona: (persona: PersonaId) => void;
  setPrimaryLocation: (location: NamedLocation) => void;
  setGpsLocation: (
    location: NamedLocation,
    source?: GpsLocationSource,
    activate?: boolean,
  ) => void;
  setUseGpsLocation: (enabled: boolean) => void;
  toggleSavedLocation: (location: NamedLocation) => void;
  removeSavedLocation: (locationId: string) => void;
  setLanguage: (language: UserProfile["language"]) => void;
  syncProfile: () => Promise<void>;
  resetOnboarding: () => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      deviceId: "",
      onboardingComplete: false,
      profile: null,
      gpsLocation: null,
      gpsUpdatedAt: null,
      gpsSource: null,
      useGpsLocation: false,

      ensureDeviceId: () => {
        const existing = get().deviceId;
        if (existing) return existing;
        const id = randomDeviceId();
        set({ deviceId: id });
        return id;
      },

      completeOnboarding: async (persona, location, options) => {
        const deviceId = get().ensureDeviceId();
        const profile = createDefaultProfile(deviceId, persona);
        profile.locations = [location];
        profile.primaryLocationId = location.id;
        const saved = await Promise.race([
          putProfile(profile).catch(() => profile),
          new Promise<UserProfile>((resolve) => {
            setTimeout(() => {
              resolve(profile);
            }, 1500);
          }),
        ]);
        const isGps = Boolean(options?.isGps);
        set({
          profile: saved,
          onboardingComplete: true,
          ...(isGps
            ? {
                gpsLocation: location,
                gpsUpdatedAt: new Date().toISOString(),
                gpsSource: "current" as const,
                useGpsLocation: true,
              }
            : {
                useGpsLocation: false,
              }),
        });
      },

      setActivePersona: (persona) => {
        const profile = get().profile;
        if (!profile) return;
        if (!profile.personas.includes(persona)) return;
        set({ profile: { ...profile, activePersona: persona } });
      },

      setPrimaryLocation: (location) => {
        const profile = get().profile;
        if (!profile) return;
        const exists = profile.locations.some((l) => l.id === location.id);
        const locations = exists ? profile.locations : [...profile.locations, location];
        set({
          useGpsLocation: false,
          profile: {
            ...profile,
            locations,
            primaryLocationId: location.id,
          },
        });
      },

      setGpsLocation: (location, source = "current", activate = true) => {
        const state = get();
        set({
          gpsLocation: location,
          gpsUpdatedAt: new Date().toISOString(),
          gpsSource: source,
          useGpsLocation: activate ? true : state.useGpsLocation,
        });
      },

      setUseGpsLocation: (enabled) => {
        const state = get();
        if (enabled && !state.gpsLocation) return;
        set({ useGpsLocation: enabled });
      },

      toggleSavedLocation: (location) => {
        const profile = get().profile;
        if (!profile) return;
        const exists = profile.locations.some((l) => l.id === location.id);
        if (exists) {
          if (profile.locations.length <= 1) return;
          const remaining = profile.locations.filter((l) => l.id !== location.id);
          const nextPrimary =
            profile.primaryLocationId === location.id
              ? (remaining[0]?.id ?? profile.primaryLocationId)
              : profile.primaryLocationId;
          set({
            profile: {
              ...profile,
              locations: remaining,
              primaryLocationId: nextPrimary,
            },
          });
          return;
        }
        set({
          profile: {
            ...profile,
            locations: [...profile.locations, location],
          },
        });
      },

      removeSavedLocation: (locationId) => {
        const profile = get().profile;
        if (!profile || profile.locations.length <= 1) return;
        const remaining = profile.locations.filter((l) => l.id !== locationId);
        if (remaining.length === profile.locations.length) return;
        const nextPrimary =
          profile.primaryLocationId === locationId
            ? (remaining[0]?.id ?? profile.primaryLocationId)
            : profile.primaryLocationId;
        set({
          profile: {
            ...profile,
            locations: remaining,
            primaryLocationId: nextPrimary,
          },
        });
      },

      setLanguage: (language) => {
        const profile = get().profile;
        if (!profile) return;
        set({ profile: { ...profile, language } });
      },

      syncProfile: async () => {
        const profile = get().profile;
        if (!profile) return;
        try {
          const saved = await putProfile(profile);
          set({ profile: saved });
        } catch {
          // Local state stays intact if backend sync is unavailable.
        }
      },

      resetOnboarding: () => {
        set({
          onboardingComplete: false,
          profile: null,
          gpsLocation: null,
          gpsUpdatedAt: null,
          gpsSource: null,
          useGpsLocation: false,
        });
      },
    }),
    {
      name: "mausam-profile-storage",
      storage,
      partialize: (s) => ({
        deviceId: s.deviceId,
        onboardingComplete: s.onboardingComplete,
        profile: s.profile,
        gpsLocation: s.gpsLocation,
        gpsUpdatedAt: s.gpsUpdatedAt,
        gpsSource: s.gpsSource,
        useGpsLocation: s.useGpsLocation,
      }),
    },
  ),
);

export function useActiveLocation(): NamedLocation | null {
  const profile = useProfileStore((s) => s.profile);
  const gpsLocation = useProfileStore((s) => s.gpsLocation);
  const useGpsLocation = useProfileStore((s) => s.useGpsLocation);
  if (useGpsLocation && gpsLocation) {
    return gpsLocation;
  }
  if (!profile) return gpsLocation;
  return (
    profile.locations.find((l) => l.id === profile.primaryLocationId) ??
    profile.locations[0] ??
    gpsLocation
  );
}
