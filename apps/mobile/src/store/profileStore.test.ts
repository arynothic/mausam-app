import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NamedLocation, UserProfile } from "@mausam/shared";

const storageMap = new Map<string, string>();

vi.mock("@/lib/persistStorage", () => ({
  zustandPersistStorage: {
    getItem: (name: string) => Promise.resolve(storageMap.get(name) ?? null),
    setItem: (name: string, value: string) => {
      storageMap.set(name, value);
      return Promise.resolve();
    },
    removeItem: (name: string) => {
      storageMap.delete(name);
      return Promise.resolve();
    },
  },
}));

const putProfileMock = vi.fn<(profile: UserProfile) => Promise<UserProfile>>((p) =>
  Promise.resolve(p),
);

vi.mock("@/lib/api", () => ({
  putProfile: (profile: UserProfile) => putProfileMock(profile),
}));

import { useProfileStore } from "./profileStore";

const mumbai: NamedLocation = {
  id: "in-mumbai",
  name: "Mumbai",
  state: "Maharashtra",
  country: "IN",
  point: { lat: 19.076, lon: 72.8777 },
};

const pune: NamedLocation = {
  id: "in-pune",
  name: "Pune",
  state: "Maharashtra",
  country: "IN",
  point: { lat: 18.5204, lon: 73.8567 },
};

describe("useProfileStore", () => {
  beforeEach(() => {
    storageMap.clear();
    putProfileMock.mockClear();
    useProfileStore.setState({
      deviceId: "",
      onboardingComplete: false,
      profile: null,
    });
  });

  it("completes onboarding, switches persona/location/language, and resets", async () => {
    await useProfileStore.getState().completeOnboarding("runner", mumbai);
    let state = useProfileStore.getState();

    expect(state.onboardingComplete).toBe(true);
    expect(state.deviceId).toMatch(/^dev-/);
    expect(state.profile?.activePersona).toBe("runner");
    expect(state.profile?.primaryLocationId).toBe("in-mumbai");
    expect(putProfileMock).toHaveBeenCalledTimes(1);

    state.setActivePersona("farmer");
    expect(useProfileStore.getState().profile?.activePersona).toBe("farmer");

    state.setPrimaryLocation(pune);
    state = useProfileStore.getState();
    expect(state.profile?.primaryLocationId).toBe("in-pune");
    expect(state.profile?.locations.map((l) => l.id)).toEqual(["in-mumbai", "in-pune"]);

    state.setLanguage("hi");
    expect(useProfileStore.getState().profile?.language).toBe("hi");

    await state.syncProfile();
    expect(putProfileMock).toHaveBeenCalledTimes(2);

    state.resetOnboarding();
    state = useProfileStore.getState();
    expect(state.onboardingComplete).toBe(false);
    expect(state.profile).toBeNull();
  });

  it("supports GPS location mode, favourite saving, and safe removal", async () => {
    await useProfileStore.getState().completeOnboarding("general", mumbai, { isGps: true });
    let state = useProfileStore.getState();
    expect(state.useGpsLocation).toBe(true);
    expect(state.gpsLocation?.id).toBe("in-mumbai");

    state.toggleSavedLocation(pune);
    expect(useProfileStore.getState().profile?.locations.map((l) => l.id)).toEqual([
      "in-mumbai",
      "in-pune",
    ]);

    const gpsDelhi: NamedLocation = {
      id: "gps-28.61-77.21",
      name: "New Delhi",
      country: "IN",
      point: { lat: 28.61, lon: 77.21 },
    };
    state.setGpsLocation(gpsDelhi, "current", true);
    state = useProfileStore.getState();
    expect(state.useGpsLocation).toBe(true);
    expect(state.gpsLocation?.id).toBe("gps-28.61-77.21");

    state.removeSavedLocation("in-pune");
    expect(useProfileStore.getState().profile?.locations.map((l) => l.id)).toEqual(["in-mumbai"]);
    // Guard prevents removing the last remaining saved favourite
    state.removeSavedLocation("in-mumbai");
    expect(useProfileStore.getState().profile?.locations).toHaveLength(1);
  });

  it("completes onboarding offline even if putProfile rejects", async () => {
    putProfileMock.mockRejectedValueOnce(new Error("offline"));
    await useProfileStore.getState().completeOnboarding("parent", mumbai);
    const state = useProfileStore.getState();
    expect(state.onboardingComplete).toBe(true);
    expect(state.profile?.activePersona).toBe("parent");
  });
});
