import { beforeEach, describe, expect, it, vi } from "vitest";
import { FIXTURE_SNAPSHOT, buildHomeFeed, profileFor } from "@mausam/shared";

const memory = new Map<string, string>();

vi.mock("@/lib/persistStorage", () => ({
  readString: (key: string) => Promise.resolve(memory.get(key) ?? null),
  writeString: (key: string, value: string) => {
    memory.set(key, value);
    return Promise.resolve();
  },
}));

import {
  cacheHomeFeed,
  cacheWeatherSnapshot,
  getCachedHomeFeed,
  getCachedWeatherSnapshot,
} from "./offlineCache";

describe("offlineCache", () => {
  beforeEach(() => {
    memory.clear();
  });

  it("round-trips weather snapshots by location id", async () => {
    await cacheWeatherSnapshot("delhi", FIXTURE_SNAPSHOT);
    const loaded = await getCachedWeatherSnapshot("delhi");
    expect(loaded?.location.name).toBe(FIXTURE_SNAPSHOT.location.name);
    expect(await getCachedWeatherSnapshot("missing")).toBeNull();
  });

  it("round-trips home feeds by location and persona", async () => {
    const feed = buildHomeFeed(FIXTURE_SNAPSHOT, profileFor("runner"));
    await cacheHomeFeed("delhi", "runner", feed);
    const loaded = await getCachedHomeFeed("delhi", "runner");
    expect(loaded?.activePersona).toBe("runner");
    expect(loaded?.cards.length).toBe(feed.cards.length);
  });

  it("returns null on corrupt cached JSON", async () => {
    memory.set("weather:corrupt", "{bad-json");
    memory.set("feed:corrupt:runner", "{bad-json");
    expect(await getCachedWeatherSnapshot("corrupt")).toBeNull();
    expect(await getCachedHomeFeed("corrupt", "runner")).toBeNull();
  });
});
