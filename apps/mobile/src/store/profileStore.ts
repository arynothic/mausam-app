import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { NamedLocation, PersonaId, UserProfile } from "@mausam/shared";
import { createDefaultProfile } from "@/lib/defaultProfile";
import { putProfile } from "@/lib/api";
import { zustandPersistStorage } from "@/lib/persistStorage";

const storage = createJSONStorage(() => zustandPersistStorage);

function randomDeviceId(): string {
  return `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

interface ProfileState {
  deviceId: string;
  onboardingComplete: boolean;
  profile: UserProfile | null;
  ensureDeviceId: () => string;
  completeOnboarding: (persona: PersonaId, location: NamedLocation) => Promise<void>;
  setActivePersona: (persona: PersonaId) => void;
  setPrimaryLocation: (location: NamedLocation) => void;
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

      ensureDeviceId: () => {
        const existing = get().deviceId;
        if (existing) return existing;
        const id = randomDeviceId();
        set({ deviceId: id });
        return id;
      },

      completeOnboarding: async (persona, location) => {
        const deviceId = get().ensureDeviceId();
        const profile = createDefaultProfile(deviceId, persona);
        profile.locations = [location];
        profile.primaryLocationId = location.id;
        const saved = await putProfile(profile).catch(() => profile);
        set({ profile: saved, onboardingComplete: true });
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
        const locations = exists
          ? profile.locations.map((l) => (l.id === location.id ? location : l))
          : [...profile.locations, location];
        set({
          profile: {
            ...profile,
            locations,
            primaryLocationId: location.id,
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
        const saved = await putProfile(profile);
        set({ profile: saved });
      },

      resetOnboarding: () => {
        set({ onboardingComplete: false, profile: null });
      },
    }),
    {
      name: "mausam-profile-storage",
      storage,
      partialize: (s) => ({
        deviceId: s.deviceId,
        onboardingComplete: s.onboardingComplete,
        profile: s.profile,
      }),
    },
  ),
);

export function useActiveLocation(): NamedLocation | null {
  const profile = useProfileStore((s) => s.profile);
  if (!profile) return null;
  return (
    profile.locations.find((l) => l.id === profile.primaryLocationId) ??
    profile.locations[0] ??
    null
  );
}
