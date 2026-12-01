import { describe, expect, it } from "vitest";
import { en } from "./en";
import { hi } from "./hi";

function collectLeafPaths(obj: Record<string, Record<string, string>>): string[] {
  const paths: string[] = [];
  for (const [section, entries] of Object.entries(obj)) {
    for (const [key, val] of Object.entries(entries)) {
      expect(val.trim().length).toBeGreaterThan(0);
      paths.push(`${section}.${key}`);
    }
  }
  return paths.sort();
}

describe("i18n message trees", () => {
  it("en and hi contain identical, non-empty translation keys", () => {
    const enKeys = collectLeafPaths(en as unknown as Record<string, Record<string, string>>);
    const hiKeys = collectLeafPaths(hi as unknown as Record<string, Record<string, string>>);
    expect(hiKeys).toEqual(enKeys);
  });
});
