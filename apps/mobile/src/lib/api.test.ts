import { afterEach, describe, expect, it, vi } from "vitest";

const { platformState, constantsState } = vi.hoisted((): {
  platformState: { OS: "android" | "ios" | "web" };
  constantsState: { expoConfig: { hostUri?: string } | null };
} => ({
  platformState: { OS: "android" },
  constantsState: { expoConfig: null },
}));

vi.mock("react-native", () => ({
  Platform: platformState,
}));

vi.mock("expo-constants", () => ({
  default: constantsState,
}));

import { getApiBaseUrl, isTunnelWithoutPublicApiUrl } from "./api";

describe("getApiBaseUrl", () => {
  afterEach(() => {
    delete process.env.EXPO_PUBLIC_API_URL;
    constantsState.expoConfig = null;
    platformState.OS = "android";
  });

  it("prefers EXPO_PUBLIC_API_URL when set", () => {
    process.env.EXPO_PUBLIC_API_URL = "https://example.ngrok.io/";
    expect(getApiBaseUrl()).toBe("https://example.ngrok.io");
    expect(isTunnelWithoutPublicApiUrl()).toBe(false);
  });

  it("derives LAN API URL from Expo hostUri when not a tunnel URL", () => {
    platformState.OS = "android";
    constantsState.expoConfig = { hostUri: "10.97.230.239:8081" };
    expect(getApiBaseUrl()).toBe("http://10.97.230.239:3001");
    expect(isTunnelWithoutPublicApiUrl()).toBe(false);
  });

  it("ignores exp.direct tunnel hostUri and flags tunnel-without-public-api on native", () => {
    platformState.OS = "android";
    constantsState.expoConfig = { hostUri: "38rhtc8-anonymous-8081.exp.direct" };
    expect(getApiBaseUrl()).toBe("http://10.0.2.2:3001");
    expect(isTunnelWithoutPublicApiUrl()).toBe(true);

    platformState.OS = "web";
    expect(getApiBaseUrl()).toBe("http://localhost:3001");
    expect(isTunnelWithoutPublicApiUrl()).toBe(false);
  });
});
